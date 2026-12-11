import { corsHeaders } from '../_shared/cors.ts';
import {
  apiJson,
  bearerToken,
  PLATFORM_NOTIFY_SCOPE,
  scopeAllows,
  verifyPlatformToken,
} from '../_shared/platform-auth.ts';
import { sendExpoPushNotification } from '../_shared/push.ts';
import { createServiceClient } from '../_shared/supabase.ts';

const PATIENT_ID_PATTERN = /^[A-Za-z0-9]{6,20}$/;
const IDEMPOTENCY_PATTERN = /^[A-Za-z0-9_.:-]{8,80}$/;
const TITLE_MAX = 80;
const BODY_MAX = 240;

type Notice = {
  patientId: string;
  title: string;
  body: string;
  idempotencyKey: string;
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return apiJson({ error: 'Method not allowed' }, 405);

  const token = bearerToken(request);
  if (!token) return apiJson({ error: 'Missing access token' }, 401);
  const claims = await verifyPlatformToken(token);
  if (!claims) return apiJson({ error: 'Invalid access token' }, 401);
  if (!scopeAllows(claims.scope, PLATFORM_NOTIFY_SCOPE)) {
    return apiJson({ error: 'This app cannot send notifications' }, 403);
  }

  let notice: Notice;
  try {
    notice = await readNotice(request);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid notification';
    return apiJson({ error: message }, 400);
  }

  const supabase = createServiceClient();
  const appResult = await supabase
    .from('organization_platform_apps')
    .select('id, organization_id, client_id, status, name, scopes')
    .eq('id', claims.app_id)
    .maybeSingle();
  const app = appResult.data;
  if (
    appResult.error ||
    !app ||
    app.organization_id !== claims.org_id ||
    app.client_id !== claims.sub ||
    app.status !== 'active' ||
    !scopeAllows(app.scopes, PLATFORM_NOTIFY_SCOPE)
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

  const recipient = await findConnectedPatient(claims.org_id, notice.patientId);
  if (!recipient) return apiJson({ error: 'Patient not found' }, 404);
  if (!(await hasNotificationGrant(claims.org_id, recipient.connectionId))) {
    return apiJson({ error: 'The patient has not allowed notifications' }, 403);
  }

  const organization = await supabase
    .from('provider_organizations')
    .select('name')
    .eq('id', claims.org_id)
    .maybeSingle();
  if (organization.error || !organization.data?.name) {
    return apiJson({ error: 'Could not send the notification' }, 500);
  }

  try {
    const delivery = await sendExpoPushNotification({
      service: supabase,
      userId: recipient.userId,
      domain: 'platform',
      eventType: 'organization_notice',
      title: organization.data.name.slice(0, TITLE_MAX),
      body: `${notice.title}\n${notice.body}`.slice(0, BODY_MAX + TITLE_MAX + 1),
      dedupeKey: `platform.${app.id}.${notice.idempotencyKey}`,
      data: {
        source: 'platform',
        organization_name: organization.data.name,
        app_name: app.name,
      },
    });
    return apiJson({
      inbox: 'recorded',
      push: delivery.deliveryStatus,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not send the notification';
    return apiJson({ error: message }, 500);
  }
});

async function readNotice(request: Request): Promise<Notice> {
  const body = (await request.json()) as {
    patient_id?: unknown;
    title?: unknown;
    body?: unknown;
    idempotency_key?: unknown;
  };
  const patientId = typeof body.patient_id === 'string' ? body.patient_id.trim() : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const message = typeof body.body === 'string' ? body.body.trim() : '';
  const idempotencyKey = typeof body.idempotency_key === 'string' ? body.idempotency_key.trim() : '';
  if (!PATIENT_ID_PATTERN.test(patientId)) throw new Error('patient_id is not valid');
  if (!title || title.length > TITLE_MAX) throw new Error('title must be 1 to 80 characters');
  if (!message || message.length > BODY_MAX) throw new Error('body must be 1 to 240 characters');
  if (!IDEMPOTENCY_PATTERN.test(idempotencyKey)) {
    throw new Error('idempotency_key must be 8 to 80 letters, numbers, or . _ : -');
  }
  return { patientId, title, body: message, idempotencyKey };
}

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

async function hasNotificationGrant(organizationId: string, connectionId: string): Promise<boolean> {
  const supabase = createServiceClient();
  const definitionResult = await supabase
    .from('consent_definitions')
    .select('id')
    .eq('code', 'notifications')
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
