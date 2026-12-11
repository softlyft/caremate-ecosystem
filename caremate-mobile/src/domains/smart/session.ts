import { authStorage } from '@/lib/storage';

const CHUNK = 1500;

export type SmartPatientSession = {
  accessToken: string;
  patientId?: string;
  fhirBase: string;
  clientId: string;
  scope?: string;
};

function baseKey(organizationId: string): string {
  return `smart.${organizationId}`;
}

export async function readSmartSession(
  organizationId: string,
): Promise<SmartPatientSession | null> {
  const countRaw = await authStorage.getItem(`${baseKey(organizationId)}.n`);
  const count = Number(countRaw);
  if (!countRaw || !Number.isInteger(count) || count < 1) return null;

  const parts: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const part = await authStorage.getItem(`${baseKey(organizationId)}.${index}`);
    if (part == null) return null;
    parts.push(part);
  }

  try {
    const parsed = JSON.parse(parts.join('')) as SmartPatientSession;
    if (!parsed.accessToken || !parsed.fhirBase || !parsed.clientId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function writeSmartSession(
  organizationId: string,
  session: SmartPatientSession,
): Promise<void> {
  const raw = JSON.stringify(session);
  const count = Math.max(1, Math.ceil(raw.length / CHUNK));
  await clearSmartSession(organizationId);
  for (let index = 0; index < count; index += 1) {
    await authStorage.setItem(
      `${baseKey(organizationId)}.${index}`,
      raw.slice(index * CHUNK, (index + 1) * CHUNK),
    );
  }
  await authStorage.setItem(`${baseKey(organizationId)}.n`, String(count));
}

export async function clearSmartSession(organizationId: string): Promise<void> {
  const countRaw = await authStorage.getItem(`${baseKey(organizationId)}.n`);
  const count = Number(countRaw);
  const limit = Number.isInteger(count) && count > 0 ? count : 8;
  await authStorage.removeItem(`${baseKey(organizationId)}.n`);
  for (let index = 0; index < limit; index += 1) {
    await authStorage.removeItem(`${baseKey(organizationId)}.${index}`);
  }
}
