import { corsHeaders } from '../_shared/cors.ts';
import { apiJson, hashesMatch, sha256Hex, signPlatformToken } from '../_shared/platform-auth.ts';
import { createServiceClient } from '../_shared/supabase.ts';

type Credentials = {
  grantType: string;
  clientId: string;
  clientSecret: string;
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return apiJson({ error: 'Method not allowed' }, 405);

  let credentials: Credentials;
  try {
    credentials = await readCredentials(request);
  } catch {
    return apiJson({ error: 'Invalid client credentials' }, 401);
  }

  if (credentials.grantType !== 'client_credentials' || !credentials.clientId || !credentials.clientSecret) {
    return apiJson({ error: 'Invalid client credentials' }, 401);
  }

  const supabase = createServiceClient();
  const appResult = await supabase
    .from('organization_platform_apps')
    .select('id, organization_id, client_id, status, scopes')
    .eq('client_id', credentials.clientId)
    .maybeSingle();
  if (appResult.error || !appResult.data) return apiJson({ error: 'Invalid client credentials' }, 401);

  const secretResult = await supabase
    .from('organization_platform_app_secrets')
    .select('secret_hash')
    .eq('app_id', appResult.data.id)
    .maybeSingle();
  const presented = await sha256Hex(credentials.clientSecret);
  if (
    secretResult.error ||
    !secretResult.data ||
    !hashesMatch(presented, secretResult.data.secret_hash)
  ) {
    return apiJson({ error: 'Invalid client credentials' }, 401);
  }

  if (appResult.data.status !== 'active') return apiJson({ error: 'This app is disabled' }, 403);

  const profileResult = await supabase
    .from('provider_profiles')
    .select('verification_status')
    .eq('organization_id', appResult.data.organization_id)
    .maybeSingle();
  if (profileResult.error || profileResult.data?.verification_status !== 'verified') {
    return apiJson({ error: 'This organisation is not verified' }, 403);
  }

  try {
    const token = await signPlatformToken({
      clientId: appResult.data.client_id,
      organizationId: appResult.data.organization_id,
      appId: appResult.data.id,
      scope: appResult.data.scopes,
    });
    return apiJson({
      access_token: token.accessToken,
      token_type: 'Bearer',
      expires_in: token.expiresIn,
      scope: appResult.data.scopes,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not issue a token';
    return apiJson({ error: message }, 500);
  }
});

async function readCredentials(request: Request): Promise<Credentials> {
  const contentType = request.headers.get('content-type') ?? '';
  if (contentType.includes('application/x-www-form-urlencoded')) {
    const form = new URLSearchParams(await request.text());
    return {
      grantType: form.get('grant_type') ?? '',
      clientId: form.get('client_id') ?? '',
      clientSecret: form.get('client_secret') ?? '',
    };
  }
  const body = (await request.json()) as {
    grant_type?: unknown;
    client_id?: unknown;
    client_secret?: unknown;
  };
  return {
    grantType: typeof body.grant_type === 'string' ? body.grant_type : '',
    clientId: typeof body.client_id === 'string' ? body.client_id : '',
    clientSecret: typeof body.client_secret === 'string' ? body.client_secret : '',
  };
}
