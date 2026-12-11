import { corsHeaders } from '../_shared/cors.ts';
import {
  apiJson,
  bearerToken,
  PLATFORM_READ_SCOPE,
  scopeAllows,
  verifyPlatformToken,
} from '../_shared/platform-auth.ts';
import { createServiceClient } from '../_shared/supabase.ts';

const PATIENT_ID_PATTERN = /^[A-Za-z0-9]{6,20}$/;
const LIST_LIMIT = 100;

type ConnectedPatient = {
  id: string;
  display_name: string;
  connection_status: 'approved';
  grants: string[];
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

  const requestedId = new URL(request.url).searchParams.get('patient_id');
  if (requestedId !== null && !PATIENT_ID_PATTERN.test(requestedId)) {
    return apiJson({ error: 'patient_id is not valid' }, 400);
  }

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
    if (requestedId) {
      const patient = await getConnectedPatient(claims.org_id, requestedId);
      if (!patient) return apiJson({ error: 'Patient not found' }, 404);
      return apiJson({ patient });
    }
    const listed = await listConnectedPatients(claims.org_id);
    return apiJson({
      patients: listed.patients,
      truncated: listed.truncated,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not read patients';
    return apiJson({ error: message }, 500);
  }
});

async function getConnectedPatient(
  organizationId: string,
  publicPatientId: string,
): Promise<ConnectedPatient | null> {
  const supabase = createServiceClient();
  const profileResult = await supabase
    .from('profiles')
    .select('user_id, full_name, patient_id')
    .eq('patient_id', publicPatientId)
    .is('deleted_at', null);
  if (profileResult.error) throw new Error(profileResult.error.message);
  const profiles = (profileResult.data ?? []).filter((profile) => profile.patient_id);
  if (profiles.length !== 1) return null;

  const profile = profiles[0];
  const connectionResult = await supabase
    .from('patient_provider_connections')
    .select('id')
    .eq('organization_id', organizationId)
    .eq('patient_id', profile.user_id)
    .eq('status', 'approved')
    .maybeSingle();
  if (connectionResult.error) throw new Error(connectionResult.error.message);
  if (!connectionResult.data) return null;

  const grants = await grantsForConnections(organizationId, [connectionResult.data.id]);
  return {
    id: profile.patient_id,
    display_name: profile.full_name,
    connection_status: 'approved',
    grants: grants.get(connectionResult.data.id) ?? [],
  };
}

async function listConnectedPatients(
  organizationId: string,
): Promise<{ patients: ConnectedPatient[]; truncated: boolean }> {
  const supabase = createServiceClient();
  const connectionResult = await supabase
    .from('patient_provider_connections')
    .select('id, patient_id')
    .eq('organization_id', organizationId)
    .eq('status', 'approved')
    .order('approved_at', { ascending: false })
    .limit(LIST_LIMIT + 1);
  if (connectionResult.error) throw new Error(connectionResult.error.message);

  const rows = connectionResult.data ?? [];
  const truncated = rows.length > LIST_LIMIT;
  const connections = truncated ? rows.slice(0, LIST_LIMIT) : rows;
  if (connections.length === 0) return { patients: [], truncated: false };

  const profileResult = await supabase
    .from('profiles')
    .select('user_id, full_name, patient_id')
    .in(
      'user_id',
      connections.map((connection) => connection.patient_id),
    )
    .is('deleted_at', null)
    .not('patient_id', 'is', null);
  if (profileResult.error) throw new Error(profileResult.error.message);

  const profileByUser = new Map(
    (profileResult.data ?? [])
      .filter((profile) => profile.patient_id)
      .map((profile) => [profile.user_id, profile]),
  );
  const matched = connections.filter((connection) => profileByUser.has(connection.patient_id));
  const grants = await grantsForConnections(
    organizationId,
    matched.map((connection) => connection.id),
  );

  const patients = matched
    .map((connection) => {
      const profile = profileByUser.get(connection.patient_id);
      if (!profile?.patient_id) return null;
      return {
        id: profile.patient_id,
        display_name: profile.full_name,
        connection_status: 'approved' as const,
        grants: grants.get(connection.id) ?? [],
      };
    })
    .filter((patient): patient is ConnectedPatient => patient !== null)
    .sort((left, right) => left.display_name.localeCompare(right.display_name));

  return { patients, truncated };
}

async function grantsForConnections(
  organizationId: string,
  connectionIds: string[],
): Promise<Map<string, string[]>> {
  const grants = new Map<string, string[]>();
  if (connectionIds.length === 0) return grants;

  const supabase = createServiceClient();
  const consentResult = await supabase
    .from('patient_provider_consents')
    .select('connection_id, definition_id, provision_type')
    .eq('organization_id', organizationId)
    .in('connection_id', connectionIds)
    .eq('status', 'active')
    .is('revoked_at', null);
  if (consentResult.error) throw new Error(consentResult.error.message);

  const consents = (consentResult.data ?? []).filter((consent) => consent.provision_type !== 'deny');
  const definitionIds = [...new Set(consents.map((consent) => consent.definition_id))];
  if (definitionIds.length === 0) return grants;

  const definitionResult = await supabase
    .from('consent_definitions')
    .select('id, code, active')
    .in('id', definitionIds);
  if (definitionResult.error) throw new Error(definitionResult.error.message);

  const codeByDefinition = new Map(
    (definitionResult.data ?? [])
      .filter((definition) => definition.active && definition.code)
      .map((definition) => [definition.id, definition.code]),
  );
  for (const consent of consents) {
    const code = codeByDefinition.get(consent.definition_id);
    if (!code) continue;
    const current = grants.get(consent.connection_id) ?? [];
    if (!current.includes(code)) current.push(code);
    grants.set(consent.connection_id, current);
  }
  for (const [connectionId, codes] of grants) {
    codes.sort();
    grants.set(connectionId, codes);
  }
  return grants;
}
