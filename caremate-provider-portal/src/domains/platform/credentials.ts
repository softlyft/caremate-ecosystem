import { createHash, randomBytes } from 'node:crypto';

const CLIENT_ID_PATTERN = /^cm_[A-Za-z0-9_-]{16,80}$/;

export function hashPlatformSecret(secret: string): string {
  return createHash('sha256').update(secret).digest('hex');
}

export function generatePlatformCredentials(): { clientId: string; secret: string } {
  const clientId = `cm_${randomBytes(18).toString('base64url')}`;
  const secret = `cm_secret_${randomBytes(24).toString('base64url')}`;
  if (!CLIENT_ID_PATTERN.test(clientId)) {
    throw new Error('Could not generate a client id');
  }
  return { clientId, secret };
}

export function platformScopes(flags: { notifications: boolean; messages: boolean }): string {
  const parts = ['patients:read'];
  if (flags.notifications) parts.push('notifications:write');
  if (flags.messages) parts.push('messages:write');
  return parts.join(' ');
}

export function platformScopeFlags(scopes: string): { notifications: boolean; messages: boolean } {
  const parts = scopes.split(' ');
  return {
    notifications: parts.includes('notifications:write'),
    messages: parts.includes('messages:write'),
  };
}

export function platformSampleRequests(input: {
  baseUrl: string;
  anonKey: string;
  clientId: string;
}): { token: string; list: string; one: string; notify: string; emergency: string; message: string } {
  const root = input.baseUrl.replace(/\/$/, '');
  const tokenUrl = `${root}/functions/v1/platform-token`;
  const patientsUrl = `${root}/functions/v1/platform-patients`;
  const notifyUrl = `${root}/functions/v1/platform-notify`;
  const emergencyUrl = `${root}/functions/v1/platform-emergency`;
  const messageUrl = `${root}/functions/v1/platform-messages`;
  const anon = input.anonKey || '<anon key>';
  const clientId = input.clientId;

  const token = [
    `curl -s -X POST '${tokenUrl}' \\`,
    `  -H 'apikey: ${anon}' \\`,
    `  -H 'Content-Type: application/json' \\`,
    `  -d '{"grant_type":"client_credentials","client_id":"${clientId}","client_secret":"<secret>"}'`,
  ].join('\n');

  const list = [
    `curl -s '${patientsUrl}' \\`,
    `  -H 'apikey: ${anon}' \\`,
    `  -H 'Authorization: Bearer <access_token>'`,
  ].join('\n');

  const one = [
    `curl -s '${patientsUrl}?patient_id=<id from the list>' \\`,
    `  -H 'apikey: ${anon}' \\`,
    `  -H 'Authorization: Bearer <access_token>'`,
  ].join('\n');

  const notify = [
    `curl -s -X POST '${notifyUrl}' \\`,
    `  -H 'apikey: ${anon}' \\`,
    `  -H 'Authorization: Bearer <access_token>' \\`,
    `  -H 'Content-Type: application/json' \\`,
    `  -d '{"patient_id":"<id from the list>","title":"Visit reminder","body":"Your visit is tomorrow at 09:00.","idempotency_key":"visit-2026-12-11"}'`,
  ].join('\n');

  const emergency = [
    `curl -s '${emergencyUrl}?patient_id=<id from the list>' \\`,
    `  -H 'apikey: ${anon}' \\`,
    `  -H 'Authorization: Bearer <access_token>'`,
  ].join('\n');

  const message = [
    `curl -s -X POST '${messageUrl}' \\`,
    `  -H 'apikey: ${anon}' \\`,
    `  -H 'Authorization: Bearer <access_token>' \\`,
    `  -H 'Content-Type: application/json' \\`,
    `  -d '{"patient_id":"<id from the list>","subject":"Lab result","body":"Your result is ready to discuss.","idempotency_key":"lab-2026-12-11"}'`,
  ].join('\n');

  return { token, list, one, notify, emergency, message };
}
