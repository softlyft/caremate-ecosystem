import { corsHeaders, jsonResponse } from './cors.ts';

export const PLATFORM_READ_SCOPE = 'patients:read';
export const PLATFORM_NOTIFY_SCOPE = 'notifications:write';
export const PLATFORM_MESSAGE_SCOPE = 'messages:write';
const SCOPE_PATTERN = /^patients:read( notifications:write)?( messages:write)?$/;
const TOKEN_TTL_SECONDS = 15 * 60;

export type PlatformClaims = {
  iss: 'caremate-platform';
  aud: 'caremate-platform';
  sub: string;
  org_id: string;
  app_id: string;
  scope: string;
  iat: number;
  exp: number;
};

export function scopeAllows(scope: string, required: string): boolean {
  return SCOPE_PATTERN.test(scope) && scope.split(' ').includes(required);
}

export function apiJson(body: unknown, status = 200): Response {
  const response = jsonResponse(body, status);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export function optionsResponse(): Response {
  return new Response('ok', { headers: corsHeaders });
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function hashesMatch(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index += 1) {
    diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return diff === 0;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replaceAll('-', '+').replaceAll('_', '/') + '='.repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function signingKey(): Promise<CryptoKey> {
  const dedicated = Deno.env.get('PLATFORM_API_SIGNING_KEY')?.trim();
  const serviceRole = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? '';
  const material =
    dedicated && dedicated.length >= 32
      ? dedicated
      : serviceRole
        ? await sha256Hex(`${serviceRole}:caremate-platform-v1`)
        : '';
  if (!material) throw new Error('Platform API signing key is not configured');
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(material),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export async function signPlatformToken(input: {
  clientId: string;
  organizationId: string;
  appId: string;
  scope: string;
}): Promise<{ accessToken: string; expiresIn: number }> {
  if (!SCOPE_PATTERN.test(input.scope)) {
    throw new Error('This app has an unsupported scope');
  }
  const now = Math.floor(Date.now() / 1000);
  const claims: PlatformClaims = {
    iss: 'caremate-platform',
    aud: 'caremate-platform',
    sub: input.clientId,
    org_id: input.organizationId,
    app_id: input.appId,
    scope: input.scope,
    iat: now,
    exp: now + TOKEN_TTL_SECONDS,
  };
  const header = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(claims)));
  const signature = await crypto.subtle.sign(
    'HMAC',
    await signingKey(),
    new TextEncoder().encode(`${header}.${body}`),
  );
  return {
    accessToken: `${header}.${body}.${bytesToBase64Url(new Uint8Array(signature))}`,
    expiresIn: TOKEN_TTL_SECONDS,
  };
}

export async function verifyPlatformToken(token: string): Promise<PlatformClaims | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts;
  if (!header || !body || !signature) return null;
  try {
    const valid = await crypto.subtle.verify(
      'HMAC',
      await signingKey(),
      base64UrlToBytes(signature),
      new TextEncoder().encode(`${header}.${body}`),
    );
    if (!valid) return null;
    const claims = JSON.parse(new TextDecoder().decode(base64UrlToBytes(body))) as PlatformClaims;
    const now = Math.floor(Date.now() / 1000);
    if (claims.iss !== 'caremate-platform' || claims.aud !== 'caremate-platform') return null;
    if (!SCOPE_PATTERN.test(claims.scope)) return null;
    if (!claims.org_id || !claims.app_id || !claims.sub) return null;
    if (typeof claims.exp !== 'number' || claims.exp <= now) return null;
    return claims;
  } catch {
    return null;
  }
}

export function bearerToken(request: Request): string | null {
  const match = (request.headers.get('Authorization') ?? '').match(/^Bearer\s+(\S+)$/i);
  return match?.[1] ?? null;
}
