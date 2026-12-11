import { corsHeaders } from '../_shared/cors.ts';
import {
  encryptEnvelope,
  generateDek,
  importAesKey,
  parseMasterKey,
  unwrapDek,
  wrapDek,
} from '../_shared/field-cipher.ts';
import {
  apiJson,
  bearerToken,
  PLATFORM_MESSAGE_SCOPE,
  scopeAllows,
  verifyPlatformToken,
} from '../_shared/platform-auth.ts';
import { sendExpoPushNotification } from '../_shared/push.ts';
import { createServiceClient } from '../_shared/supabase.ts';

const PATIENT_ID_PATTERN = /^[A-Za-z0-9]{6,20}$/;
const IDEMPOTENCY_PATTERN = /^[A-Za-z0-9_.:-]{8,80}$/;
const SUBJECT_MAX = 80;
const BODY_MAX = 2000;
const PREVIEW_MAX = 160;

type OutboundMessage = {
  patientId: string;
  body: string;
  subject: string | null;
  idempotencyKey: string;
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return apiJson({ error: 'Method not allowed' }, 405);

  const token = bearerToken(request);
  if (!token) return apiJson({ error: 'Missing access token' }, 401);
  const claims = await verifyPlatformToken(token);
  if (!claims) return apiJson({ error: 'Invalid access token' }, 401);
  if (!scopeAllows(claims.scope, PLATFORM_MESSAGE_SCOPE)) {
    return apiJson({ error: 'This app cannot send messages' }, 403);
  }

  let message: OutboundMessage;
  try {
    message = await readMessage(request);
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Invalid message';
    return apiJson({ error: detail }, 400);
  }

  const supabase = createServiceClient();
  const appResult = await supabase
    .from('organization_platform_apps')
    .select('id, organization_id, client_id, status, scopes')
    .eq('id', claims.app_id)
    .maybeSingle();
  const app = appResult.data;
  if (
    appResult.error ||
    !app ||
    app.organization_id !== claims.org_id ||
    app.client_id !== claims.sub ||
    app.status !== 'active' ||
    !scopeAllows(app.scopes, PLATFORM_MESSAGE_SCOPE)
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
    const recipient = await findConnectedPatient(claims.org_id, message.patientId);
    if (!recipient) return apiJson({ error: 'Patient not found' }, 404);
    if (!(await hasMessagingGrant(claims.org_id, recipient.connectionId))) {
      return apiJson({ error: 'The patient has not allowed messaging' }, 403);
    }

    const existing = await findIdempotentMessage(app.id, message.idempotencyKey);
    const stored = existing ?? (await storeMessage(claims.org_id, app.id, recipient.userId, message));
    const push = await notifyPatient(claims.org_id, recipient.userId, stored);
    return apiJson({
      message: existing ? 'already_sent' : 'recorded',
      push,
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Could not send the message';
    return apiJson({ error: detail }, 500);
  }
});

async function readMessage(request: Request): Promise<OutboundMessage> {
  const body = (await request.json()) as {
    patient_id?: unknown;
    body?: unknown;
    subject?: unknown;
    idempotency_key?: unknown;
  };
  const patientId = typeof body.patient_id === 'string' ? body.patient_id.trim() : '';
  const text = typeof body.body === 'string' ? body.body.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const idempotencyKey = typeof body.idempotency_key === 'string' ? body.idempotency_key.trim() : '';
  if (!PATIENT_ID_PATTERN.test(patientId)) throw new Error('patient_id is not valid');
  if (!text || text.length > BODY_MAX) throw new Error('body must be 1 to 2000 characters');
  if (subject.length > SUBJECT_MAX) throw new Error('subject must be 80 characters or fewer');
  if (!IDEMPOTENCY_PATTERN.test(idempotencyKey)) {
    throw new Error('idempotency_key must be 8 to 80 letters, numbers, or . _ : -');
  }
  return { patientId, body: text, subject: subject || null, idempotencyKey };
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
  if (profileResult.error) throw new Error('Could not send the message');
  const profiles = (profileResult.data ?? []).filter((profile) => profile.patient_id);
  if (profiles.length !== 1) return null;

  const connectionResult = await supabase
    .from('patient_provider_connections')
    .select('id')
    .eq('organization_id', organizationId)
    .eq('patient_id', profiles[0].user_id)
    .eq('status', 'approved')
    .maybeSingle();
  if (connectionResult.error) throw new Error('Could not send the message');
  if (!connectionResult.data) return null;
  return { userId: profiles[0].user_id, connectionId: connectionResult.data.id };
}

async function hasMessagingGrant(organizationId: string, connectionId: string): Promise<boolean> {
  const supabase = createServiceClient();
  const definitionResult = await supabase
    .from('consent_definitions')
    .select('id')
    .eq('code', 'messaging')
    .is('organization_id', null)
    .eq('active', true)
    .maybeSingle();
  if (definitionResult.error) throw new Error('Could not send the message');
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
  if (consentResult.error) throw new Error('Could not send the message');
  return Boolean(consentResult.data);
}

async function findIdempotentMessage(
  appId: string,
  idempotencyKey: string,
): Promise<{ messageId: string; conversationId: string } | null> {
  const supabase = createServiceClient();
  const result = await supabase
    .from('message_messages')
    .select('id, conversation_id')
    .contains('metadata', { source: 'platform', app_id: appId, idempotency_key: idempotencyKey })
    .maybeSingle();
  if (result.error) throw new Error('Could not send the message');
  if (!result.data) return null;
  return { messageId: result.data.id, conversationId: result.data.conversation_id };
}

async function storeMessage(
  organizationId: string,
  appId: string,
  patientUserId: string,
  message: OutboundMessage,
): Promise<{ messageId: string; conversationId: string }> {
  const key = await patientCipher(patientUserId);
  const encryptedBody = await encryptEnvelope(message.body, key);
  const encryptedSubject = message.subject ? await encryptEnvelope(message.subject, key) : null;
  const encryptedPreview = await encryptEnvelope(message.body.slice(0, PREVIEW_MAX), key);
  const now = new Date().toISOString();
  const conversationId = await ensureConversation(organizationId, patientUserId);

  const supabase = createServiceClient();
  const inserted = await supabase
    .from('message_messages')
    .insert({
      conversation_id: conversationId,
      sender_party_type: 'organization',
      sender_user_id: null,
      sender_organization_id: organizationId,
      body: encryptedBody,
      subject: encryptedSubject,
      phi_key_user_id: patientUserId,
      phi_encrypted_at: now,
      metadata: {
        source: 'platform',
        app_id: appId,
        idempotency_key: message.idempotencyKey,
        audience: 'selected',
      },
    })
    .select('id')
    .single();

  if (inserted.error?.code === '23505') {
    const existing = await findIdempotentMessage(appId, message.idempotencyKey);
    if (existing) return existing;
  }
  if (inserted.error || !inserted.data) throw new Error('Could not send the message');

  await publishConversation(conversationId, organizationId, patientUserId, encryptedPreview, now);
  await supabase.from('patient_provider_activities').insert({
    organization_id: organizationId,
    patient_id: patientUserId,
    event_type: 'message_sent',
    summary: 'Message sent',
    metadata: {
      message_id: inserted.data.id,
      conversation_id: conversationId,
      source: 'platform',
      app_id: appId,
    },
  });

  return { messageId: inserted.data.id, conversationId };
}

async function ensureConversation(organizationId: string, patientUserId: string): Promise<string> {
  const supabase = createServiceClient();
  const existing = await supabase
    .from('message_conversations')
    .select('id')
    .eq('kind', 'org_patient')
    .eq('organization_id', organizationId)
    .eq('patient_user_id', patientUserId)
    .maybeSingle();
  if (existing.error) throw new Error('Could not send the message');

  if (existing.data) {
    await ensureParticipants(existing.data.id, organizationId, patientUserId);
    return existing.data.id;
  }

  const inserted = await supabase
    .from('message_conversations')
    .insert({
      kind: 'org_patient',
      organization_id: organizationId,
      patient_user_id: patientUserId,
    })
    .select('id')
    .single();

  if (inserted.error?.code === '23505') {
    const raced = await supabase
      .from('message_conversations')
      .select('id')
      .eq('kind', 'org_patient')
      .eq('organization_id', organizationId)
      .eq('patient_user_id', patientUserId)
      .maybeSingle();
    if (!raced.data) throw new Error('Could not send the message');
    await ensureParticipants(raced.data.id, organizationId, patientUserId);
    return raced.data.id;
  }
  if (inserted.error || !inserted.data) throw new Error('Could not send the message');
  await ensureParticipants(inserted.data.id, organizationId, patientUserId);
  return inserted.data.id;
}

async function publishConversation(
  conversationId: string,
  organizationId: string,
  patientUserId: string,
  encryptedPreview: string,
  now: string,
): Promise<void> {
  const supabase = createServiceClient();
  const update = await supabase
    .from('message_conversations')
    .update({
      last_message_at: now,
      last_message_preview: encryptedPreview,
      preview_phi_key_user_id: patientUserId,
      phi_encrypted_at: now,
    })
    .eq('id', conversationId);
  if (update.error) throw new Error('Could not send the message');

  const marked = await supabase
    .from('message_participants')
    .update({ last_read_at: now })
    .eq('conversation_id', conversationId)
    .eq('party_type', 'organization')
    .eq('organization_id', organizationId);
  if (marked.error) throw new Error('Could not send the message');
}

async function ensureParticipants(
  conversationId: string,
  organizationId: string,
  patientUserId: string,
): Promise<void> {
  const supabase = createServiceClient();
  const userParticipant = await supabase
    .from('message_participants')
    .select('id')
    .eq('conversation_id', conversationId)
    .eq('party_type', 'user')
    .eq('user_id', patientUserId)
    .maybeSingle();
  if (userParticipant.error) throw new Error('Could not send the message');
  if (!userParticipant.data) {
    const inserted = await supabase.from('message_participants').insert({
      conversation_id: conversationId,
      party_type: 'user',
      user_id: patientUserId,
    });
    if (inserted.error && inserted.error.code !== '23505') throw new Error('Could not send the message');
  }

  const orgParticipant = await supabase
    .from('message_participants')
    .select('id')
    .eq('conversation_id', conversationId)
    .eq('party_type', 'organization')
    .eq('organization_id', organizationId)
    .maybeSingle();
  if (orgParticipant.error) throw new Error('Could not send the message');
  if (!orgParticipant.data) {
    const inserted = await supabase.from('message_participants').insert({
      conversation_id: conversationId,
      party_type: 'organization',
      organization_id: organizationId,
    });
    if (inserted.error && inserted.error.code !== '23505') throw new Error('Could not send the message');
  }
}

async function patientCipher(userId: string): Promise<CryptoKey> {
  const masterRaw = Deno.env.get('GATEWAY_MASTER_KEY')?.trim();
  if (!masterRaw) throw new Error('Could not send the message');
  const masterKey = parseMasterKey(masterRaw);
  const supabase = createServiceClient();
  const existing = await supabase
    .from('user_encryption_keys')
    .select('wrapped_dek')
    .eq('user_id', userId)
    .maybeSingle();
  if (existing.error) throw new Error('Could not send the message');
  if (existing.data?.wrapped_dek) {
    return importAesKey(await unwrapDek(existing.data.wrapped_dek, masterKey), ['encrypt']);
  }

  const dek = generateDek();
  const wrapped = await wrapDek(dek, masterKey);
  const inserted = await supabase.from('user_encryption_keys').insert({
    user_id: userId,
    wrapped_dek: wrapped,
    key_version: 1,
  });
  if (inserted.error?.code === '23505') {
    const raced = await supabase
      .from('user_encryption_keys')
      .select('wrapped_dek')
      .eq('user_id', userId)
      .maybeSingle();
    if (!raced.data?.wrapped_dek) throw new Error('Could not send the message');
    return importAesKey(await unwrapDek(raced.data.wrapped_dek, masterKey), ['encrypt']);
  }
  if (inserted.error) throw new Error('Could not send the message');
  return importAesKey(dek, ['encrypt']);
}

async function notifyPatient(
  organizationId: string,
  patientUserId: string,
  stored: { messageId: string; conversationId: string },
): Promise<string> {
  const supabase = createServiceClient();
  const organization = await supabase
    .from('provider_organizations')
    .select('name')
    .eq('id', organizationId)
    .maybeSingle();
  const name =
    organization.data?.name && organization.data.name.trim()
      ? organization.data.name.trim()
      : 'your provider';
  const delivery = await sendExpoPushNotification({
    service: supabase,
    userId: patientUserId,
    domain: 'messaging',
    eventType: 'org_message',
    title: name.slice(0, 80),
    body: `New message from ${name}`.slice(0, 240),
    dedupeKey: `messaging:org_message:${stored.messageId}`,
    entityType: 'message_messages',
    entityId: stored.messageId,
    createInboxRow: false,
    data: {
      conversationId: stored.conversationId,
      messageId: stored.messageId,
      organizationId,
      path: `/messages/${stored.conversationId}`,
    },
  });
  return delivery.deliveryStatus;
}
