import { corsHeaders } from '../_shared/cors.ts';
import { decryptEnvelope, importAesKey, parseMasterKey, unwrapDek } from '../_shared/field-cipher.ts';
import {
  apiJson,
  bearerToken,
  PLATFORM_READ_SCOPE,
  scopeAllows,
  verifyPlatformToken,
} from '../_shared/platform-auth.ts';
import { createServiceClient } from '../_shared/supabase.ts';

const PATIENT_ID_PATTERN = /^[A-Za-z0-9]{6,20}$/;
const JSON_FIELDS = new Set(['allergies', 'chronic_conditions', 'emergency_contacts']);
const PHI_FIELDS = [
  'blood_group',
  'allergies',
  'chronic_conditions',
  'emergency_contacts',
  'insurance_provider',
] as const;

type EmergencyContact = {
  name: string;
  phone: string;
  relationship: string;
};

type EmergencyProfile = {
  blood_group: string | null;
  allergies: string[];
  conditions: string[];
  insurance_provider: string | null;
  emergency_contacts: EmergencyContact[];
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'GET') return apiJson({ error: 'Method not allowed' }, 405);

  const token = bearerToken(request);
  if (!token) return apiJson({ error: 'Missing access token' }, 401);
  const claims = await verifyPlatformToken(token);
  if (!claims || !scopeAllows(claims.scope, PLATFORM_READ_SCOPE)) {
    return apiJson({ error: 'Invalid access token' }, 401);
  }

  const patientId = new URL(request.url).searchParams.get('patient_id') ?? '';
  if (!PATIENT_ID_PATTERN.test(patientId)) return apiJson({ error: 'patient_id is not valid' }, 400);

  const supabase = createServiceClient();
  const appResult = await supabase
    .from('organization_platform_apps')
    .select('id, organization_id, client_id, status')
    .eq('id', claims.app_id)
    .maybeSingle();
  const app = appResult.data;
  if (
    appResult.error ||
    !app ||
    app.organization_id !== claims.org_id ||
    app.client_id !== claims.sub ||
    app.status !== 'active'
  ) {
    return apiJson({ error: 'Invalid access token' }, 401);
  }

  const profileResult = await supabase
    .from('provider_profiles')
    .select('verification_status')
    .eq('organization_id', claims.org_id)
    .maybeSingle();
  if (profileResult.error || profileResult.data?.verification_status !== 'verified') {
    return apiJson({ error: 'This organisation is not verified' }, 403);
  }

  try {
    const recipient = await findConnectedPatient(claims.org_id, patientId);
    if (!recipient) return apiJson({ error: 'Patient not found' }, 404);
    if (!(await hasEmergencyGrant(claims.org_id, recipient.connectionId))) {
      return apiJson({ error: 'The patient has not shared an emergency profile' }, 403);
    }

    const emergencyProfile = await readEmergencyProfile(recipient.userId);
    return apiJson({
      patient_id: patientId,
      emergency_profile: emergencyProfile,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not read the emergency profile';
    return apiJson({ error: message }, 500);
  }
});

async function findConnectedPatient(
  organizationId: string,
  publicPatientId: string,
): Promise<{ userId: string; connectionId: string } | null> {
  const supabase = createServiceClient();
  const profileResult = await supabase
    .from('profiles')
    .select('user_id, patient_id')
    .eq('patient_id', publicPatientId)
    .is('deleted_at', null);
  if (profileResult.error) throw new Error(profileResult.error.message);
  const profiles = (profileResult.data ?? []).filter((profile) => profile.patient_id);
  if (profiles.length !== 1) return null;

  const connectionResult = await supabase
    .from('patient_provider_connections')
    .select('id')
    .eq('organization_id', organizationId)
    .eq('patient_id', profiles[0].user_id)
    .eq('status', 'approved')
    .maybeSingle();
  if (connectionResult.error) throw new Error(connectionResult.error.message);
  if (!connectionResult.data) return null;
  return { userId: profiles[0].user_id, connectionId: connectionResult.data.id };
}

async function hasEmergencyGrant(organizationId: string, connectionId: string): Promise<boolean> {
  const supabase = createServiceClient();
  const definitionResult = await supabase
    .from('consent_definitions')
    .select('id')
    .eq('code', 'emergency')
    .is('organization_id', null)
    .eq('active', true)
    .maybeSingle();
  if (definitionResult.error) throw new Error(definitionResult.error.message);
  if (!definitionResult.data) return false;

  const consentResult = await supabase
    .from('patient_provider_consents')
    .select('id')
    .eq('organization_id', organizationId)
    .eq('connection_id', connectionId)
    .eq('definition_id', definitionResult.data.id)
    .eq('status', 'active')
    .eq('provision_type', 'permit')
    .is('revoked_at', null)
    .maybeSingle();
  if (consentResult.error) throw new Error(consentResult.error.message);
  return Boolean(consentResult.data);
}

async function readEmergencyProfile(userId: string): Promise<EmergencyProfile | null> {
  const supabase = createServiceClient();
  const result = await supabase
    .from('emergency_profiles')
    .select('blood_group, allergies, chronic_conditions, emergency_contacts, insurance_provider')
    .eq('user_id', userId)
    .maybeSingle();
  if (result.error) throw new Error(result.error.message);
  if (!result.data) return null;

  const record = await decryptRecord(userId, result.data as Record<string, unknown>);
  return {
    blood_group: asText(record.blood_group),
    allergies: asStringList(record.allergies),
    conditions: asStringList(record.chronic_conditions),
    insurance_provider: asText(record.insurance_provider),
    emergency_contacts: asContacts(record.emergency_contacts),
  };
}

async function decryptRecord(
  userId: string,
  record: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const needsCipher = PHI_FIELDS.some((field) => {
    const value = record[field];
    return typeof value === 'string' && value.startsWith('v1:');
  });
  if (!needsCipher) return record;

  const masterRaw = Deno.env.get('GATEWAY_MASTER_KEY')?.trim();
  if (!masterRaw) throw new Error('Emergency profile could not be read');

  const supabase = createServiceClient();
  const keyResult = await supabase
    .from('user_encryption_keys')
    .select('wrapped_dek')
    .eq('user_id', userId)
    .maybeSingle();
  if (keyResult.error || !keyResult.data?.wrapped_dek) {
    throw new Error('Emergency profile could not be read');
  }

  try {
    const dek = await unwrapDek(keyResult.data.wrapped_dek, parseMasterKey(masterRaw));
    const key = await importAesKey(dek);
    const out = { ...record };
    for (const field of PHI_FIELDS) {
      const value = out[field];
      if (typeof value !== 'string' || value === '') continue;
      const plaintext = await decryptEnvelope(value, key);
      if (JSON_FIELDS.has(field)) {
        try {
          out[field] = JSON.parse(plaintext);
        } catch {
          out[field] = plaintext;
        }
      } else {
        out[field] = plaintext;
      }
    }
    return out;
  } catch {
    throw new Error('Emergency profile could not be read');
  }
}

function asText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() && !value.startsWith('v1:') ? value : null;
}

function asStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

function asContacts(value: unknown): EmergencyContact[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const row = item as Record<string, unknown>;
    const name = typeof row.name === 'string' ? row.name.trim() : '';
    if (!name) return [];
    return [
      {
        name,
        phone: typeof row.phone === 'string' ? row.phone : '',
        relationship: typeof row.relationship === 'string' ? row.relationship : '',
      },
    ];
  });
}
