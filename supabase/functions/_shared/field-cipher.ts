const PREFIX = 'v1:';

function bytesFromBase64(value: string): Uint8Array {
  const normalized = value.replaceAll('-', '+').replaceAll('_', '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function bytesToString(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes);
}

export function parseMasterKey(raw: string): Uint8Array {
  const trimmed = raw.trim();
  try {
    const decoded = bytesFromBase64(trimmed);
    if (decoded.length === 32) return decoded;
  } catch {
    // A raw 32-character key is accepted below.
  }
  const utf8 = new TextEncoder().encode(trimmed);
  if (utf8.length === 32) return utf8;
  throw new Error('GATEWAY_MASTER_KEY must be a 32-byte key');
}

function copyBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export function importAesKey(raw: Uint8Array, usages: KeyUsage[] = ['decrypt']): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', copyBuffer(raw), { name: 'AES-GCM' }, false, usages);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export function generateDek(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(32));
}

export async function encryptEnvelope(plaintext: string, key: CryptoKey): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: copyBuffer(iv) }, key, new TextEncoder().encode(plaintext)),
  );
  const tag = encrypted.slice(encrypted.length - 16);
  const cipher = encrypted.slice(0, encrypted.length - 16);
  return ['v1', bytesToBase64Url(iv), bytesToBase64Url(tag), bytesToBase64Url(cipher)].join(':');
}

export async function wrapDek(dek: Uint8Array, masterKey: Uint8Array): Promise<string> {
  return encryptEnvelope(bytesToBase64Url(dek), await importAesKey(masterKey, ['encrypt']));
}

export async function decryptEnvelope(payload: string, key: CryptoKey): Promise<string> {
  if (!payload.startsWith(PREFIX)) return payload;
  const parts = payload.split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') throw new Error('Invalid ciphertext envelope');
  const iv = bytesFromBase64(parts[1]);
  const tag = bytesFromBase64(parts[2]);
  const cipher = bytesFromBase64(parts[3]);
  const combined = new Uint8Array(cipher.length + tag.length);
  combined.set(cipher, 0);
  combined.set(tag, cipher.length);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: copyBuffer(iv) },
    key,
    copyBuffer(combined),
  );
  return bytesToString(new Uint8Array(plain));
}

export async function unwrapDek(wrappedDek: string, masterKey: Uint8Array): Promise<Uint8Array> {
  const dekText = await decryptEnvelope(wrappedDek, await importAesKey(masterKey));
  return bytesFromBase64(dekText);
}
