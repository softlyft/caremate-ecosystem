import * as Application from 'expo-application';
import * as WebBrowser from 'expo-web-browser';

import { browserReachableUrl, deviceReachableUrl } from '@/domains/smart/dev-host';
import { redirectUriForBundle, SMART_STANDALONE_SCOPES } from '@/domains/smart/fhir-base';
import { authorizationUrl, randomUrlSafe, sha256Url } from '@/domains/smart/pkce';
import {
  clearSmartSession,
  writeSmartSession,
  type SmartPatientSession,
} from '@/domains/smart/session';

WebBrowser.maybeCompleteAuthSession();

export class SmartAuthCancelled extends Error {
  constructor() {
    super('Sign-in was cancelled.');
    this.name = 'SmartAuthCancelled';
  }
}

type SmartConfiguration = {
  authorization_endpoint: string;
  token_endpoint: string;
};

type TokenResponse = {
  access_token?: string;
  scope?: string;
  patient?: string;
  id_token?: string;
  error?: string;
  error_description?: string;
};

export async function authorizeSmartClient(input: {
  organizationId: string;
  fhirBase: string;
  clientId: string;
  scopes?: string;
}): Promise<SmartPatientSession> {
  const redirectUri = redirectUriForBundle(Application.applicationId);
  const smart = await readSmartConfiguration(deviceReachableUrl(input.fhirBase));
  const verifier = randomUrlSafe(32);
  const state = randomUrlSafe(16);
  const challenge = await sha256Url(verifier);
  const url = authorizationUrl({
    authorizationEndpoint: browserReachableUrl(smart.authorization_endpoint),
    clientId: input.clientId,
    redirectUri,
    scopes: input.scopes?.trim() || SMART_STANDALONE_SCOPES,
    fhirBase: input.fhirBase,
    state,
    codeChallenge: challenge,
  });

  const result = await WebBrowser.openAuthSessionAsync(url, redirectUri);
  if (result.type !== 'success') {
    throw new SmartAuthCancelled();
  }

  const query = new URL(result.url).searchParams;
  const error = query.get('error');
  if (error) {
    throw new Error(query.get('error_description') || error);
  }
  const code = query.get('code');
  if (!code || query.get('state') !== state) {
    throw new Error('The hospital sign-in did not match this device.');
  }

  const session = await exchangeCode({
    tokenEndpoint: smart.token_endpoint,
    code,
    clientId: input.clientId,
    verifier,
    fhirBase: input.fhirBase,
  });
  await writeSmartSession(input.organizationId, session);
  return session;
}

async function readSmartConfiguration(fhirBase: string): Promise<SmartConfiguration> {
  const response = await fetch(`${fhirBase.replace(/\/$/, '')}/.well-known/smart-configuration`);
  if (!response.ok) {
    throw new Error('The hospital record did not publish its sign-in configuration.');
  }
  const body = (await response.json()) as SmartConfiguration;
  if (!body.authorization_endpoint || !body.token_endpoint) {
    throw new Error('The hospital record did not publish its sign-in configuration.');
  }
  return body;
}

async function exchangeCode(input: {
  tokenEndpoint: string;
  code: string;
  clientId: string;
  verifier: string;
  fhirBase: string;
}): Promise<SmartPatientSession> {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code: input.code,
    redirect_uri: redirectUriForBundle(Application.applicationId),
    client_id: input.clientId,
    code_verifier: input.verifier,
  });
  const response = await fetch(deviceReachableUrl(input.tokenEndpoint), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const token = (await response.json()) as TokenResponse;
  if (!response.ok || !token.access_token) {
    throw new Error(
      token.error_description || token.error || 'The hospital record did not issue a token.',
    );
  }

  return {
    accessToken: token.access_token,
    patientId: patientIdFromToken(token),
    fhirBase: input.fhirBase,
    clientId: input.clientId,
    scope: token.scope,
  };
}

function patientIdFromToken(token: TokenResponse): string | undefined {
  return barePatientId(token.patient) ?? barePatientId(fhirUser(token.id_token));
}

function barePatientId(value: string | undefined): string | undefined {
  if (!value) return undefined;
  if (value.startsWith('Patient/')) return value.slice('Patient/'.length) || undefined;
  if (value.includes('/')) return undefined;
  return value;
}

function fhirUser(idToken: string | undefined): string | undefined {
  const payload = idToken?.split('.')[1];
  if (!payload) return undefined;
  try {
    const padded = payload
      .replaceAll('-', '+')
      .replaceAll('_', '/')
      .padEnd(Math.ceil(payload.length / 4) * 4, '=');
    const claims = JSON.parse(atob(padded)) as { fhirUser?: unknown };
    return typeof claims.fhirUser === 'string' ? claims.fhirUser : undefined;
  } catch {
    return undefined;
  }
}

export async function forgetSmartClient(organizationId: string): Promise<void> {
  await clearSmartSession(organizationId);
}
