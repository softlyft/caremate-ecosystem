import { rewriteLoopbackUrl } from '@/domains/smart/dev-host';
import {
  redirectUriForBundle,
  SMART_REDIRECT_URI,
  normalizeFhirBaseUrl,
} from '@/domains/smart/fhir-base';
import { authorizationUrl, sha256Url } from '@/domains/smart/pkce';

jest.mock('expo-crypto', () => {
  const { createHash } = jest.requireActual<typeof import('node:crypto')>('node:crypto');
  return {
    CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
    CryptoEncoding: { BASE64: 'base64' },
    digestStringAsync: async (_algorithm: string, value: string) =>
      createHash('sha256').update(value).digest('base64'),
  };
});

describe('SMART FHIR base', () => {
  it('appends the R4 base to a server root', () => {
    expect(normalizeFhirBaseUrl('http://localhost:8103')).toBe('http://localhost:8103/fhir/R4');
    expect(normalizeFhirBaseUrl('http://localhost:8103/')).toBe('http://localhost:8103/fhir/R4');
  });

  it('keeps an explicit R4 base', () => {
    expect(normalizeFhirBaseUrl('https://ehr.example.org/fhir/R4/')).toBe(
      'https://ehr.example.org/fhir/R4',
    );
  });

  it('rejects a non-local http address', () => {
    expect(() => normalizeFhirBaseUrl('http://ehr.example.org/fhir/R4')).toThrow(
      'Use an https FHIR base URL.',
    );
  });
});

describe('SMART authorization URL', () => {
  it('builds a public PKCE request', () => {
    const url = new URL(
      authorizationUrl({
        authorizationEndpoint: 'https://ehr.example.org/oauth/authorize',
        clientId: 'clinic-client',
        redirectUri: SMART_REDIRECT_URI,
        scopes: 'launch/patient openid fhirUser patient/*.rs',
        fhirBase: 'https://ehr.example.org/fhir/R4',
        state: 'state-1',
        codeChallenge: 'challenge-1',
      }),
    );

    expect(url.searchParams.get('response_type')).toBe('code');
    expect(url.searchParams.get('client_id')).toBe('clinic-client');
    expect(url.searchParams.get('redirect_uri')).toBe('caremate://smart/redirect');
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('aud')).toBe('https://ehr.example.org/fhir/R4');
    expect(url.searchParams.get('client_secret')).toBeNull();
  });
});

describe('SMART loopback rewrite', () => {
  const host = '192.168.100.184';

  it('sends API calls to the machine address on the same port', () => {
    expect(rewriteLoopbackUrl('http://localhost:8103/fhir/R4', host)).toBe(
      'http://192.168.100.184:8103/fhir/R4',
    );
  });

  it('sends the login browser through the local proxy and keeps the audience', () => {
    expect(
      rewriteLoopbackUrl(
        'http://localhost:3000/oauth?aud=http://localhost:8103/fhir/R4',
        host,
        true,
      ),
    ).toBe('http://192.168.100.184:3010/oauth?aud=http://localhost:8103/fhir/R4');
    expect(rewriteLoopbackUrl('http://127.0.0.1:8103/oauth2/authorize', host, true)).toBe(
      'http://192.168.100.184:8113/oauth2/authorize',
    );
  });

  it('leaves a public EHR address unchanged', () => {
    expect(rewriteLoopbackUrl('https://ehr.example.org/fhir/R4', host)).toBe(
      'https://ehr.example.org/fhir/R4',
    );
  });
});

describe('SMART redirect', () => {
  it('uses the dev app scheme for the simulator binary', () => {
    expect(redirectUriForBundle('com.softlyft.caremate.dev')).toBe('caremate-dev://smart/redirect');
    expect(redirectUriForBundle('com.softlyft.caremate')).toBe('caremate://smart/redirect');
  });
});

describe('SMART PKCE challenge', () => {
  it('hashes the verifier as unpadded base64url', async () => {
    await expect(sha256Url('hello')).resolves.toBe('LPJNul-wow4m6DsqxbninhsWHlwfp0JecwQzYpOLmCQ');
  });
});
