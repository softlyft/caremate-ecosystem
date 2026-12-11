import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  generatePlatformCredentials,
  hashPlatformSecret,
  platformSampleRequests,
  platformScopeFlags,
  platformScopes,
} from '@/domains/platform/credentials';

describe('platform credentials', () => {
  it('issues a public client id and a secret that hashes to 64 hex characters', () => {
    const { clientId, secret } = generatePlatformCredentials();
    assert.match(clientId, /^cm_[A-Za-z0-9_-]{16,80}$/);
    assert.match(secret, /^cm_secret_[A-Za-z0-9_-]+$/);
    assert.match(hashPlatformSecret(secret), /^[0-9a-f]{64}$/);
    assert.equal(hashPlatformSecret(secret), hashPlatformSecret(secret));
    assert.notEqual(hashPlatformSecret(secret), hashPlatformSecret(`${secret}x`));
  });

  it('builds sample calls against the functions host', () => {
    const sample = platformSampleRequests({
      baseUrl: 'https://example.supabase.co/',
      anonKey: 'anon',
      clientId: 'cm_example',
    });
    assert.match(sample.token, /https:\/\/example\.supabase\.co\/functions\/v1\/platform-token/);
    assert.match(sample.token, /cm_example/);
    assert.match(sample.list, /\/functions\/v1\/platform-patients'/);
    assert.match(sample.one, /patient_id=<id from the list>/);
    assert.match(sample.notify, /\/functions\/v1\/platform-notify/);
    assert.match(sample.notify, /idempotency_key/);
    assert.match(sample.emergency, /\/functions\/v1\/platform-emergency\?patient_id=/);
    assert.match(sample.message, /\/functions\/v1\/platform-messages/);
    assert.match(sample.message, /idempotency_key/);
    assert.doesNotMatch(sample.token, /service_role/);
    assert.equal(platformScopes({ notifications: false, messages: false }), 'patients:read');
    assert.equal(
      platformScopes({ notifications: true, messages: false }),
      'patients:read notifications:write',
    );
    assert.equal(
      platformScopes({ notifications: false, messages: true }),
      'patients:read messages:write',
    );
    assert.equal(
      platformScopes({ notifications: true, messages: true }),
      'patients:read notifications:write messages:write',
    );
    assert.deepEqual(platformScopeFlags('patients:read notifications:write messages:write'), {
      notifications: true,
      messages: true,
    });
  });
});
