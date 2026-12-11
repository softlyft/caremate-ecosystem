import { deviceReachableUrl } from '@/domains/smart/dev-host';
import { clearSmartSession, type SmartPatientSession } from '@/domains/smart/session';

export type SmartChart = {
  patientName: string;
  patientId: string;
  birthDate?: string;
  gender?: string;
  identifier?: string;
  encounters: { id: string; label: string }[];
  conditions: string[];
};

type FhirPatient = {
  resourceType?: string;
  id?: string;
  name?: { given?: string[]; family?: string; text?: string }[];
  birthDate?: string;
  gender?: string;
  identifier?: { value?: string }[];
};

type FhirEncounter = {
  resourceType?: string;
  id?: string;
  status?: string;
  period?: { start?: string };
  reasonCode?: { text?: string }[];
};

type FhirCondition = {
  resourceType?: string;
  code?: { text?: string; coding?: { display?: string }[] };
};

type Bundle<T> = { entry?: { resource?: T }[] };

export async function readSmartChart(
  organizationId: string,
  session: SmartPatientSession,
): Promise<SmartChart> {
  const patient = await readPatient(organizationId, session);
  const patientId = patient.id || session.patientId;
  if (!patientId) {
    throw new Error('The sign-in did not include a patient chart.');
  }
  const patientRef = `Patient/${patientId}`;
  const [encounters, conditions] = await Promise.all([
    search<FhirEncounter>(organizationId, session, 'Encounter', {
      patient: patientRef,
      _sort: '-date',
      _count: '10',
    }),
    search<FhirCondition>(organizationId, session, 'Condition', {
      patient: patientRef,
      _count: '10',
    }),
  ]);

  return {
    patientName: patientLabel(patient),
    patientId,
    birthDate: patient.birthDate,
    gender: patient.gender,
    identifier:
      patient.identifier
        ?.map((item) => item.value)
        .filter(Boolean)
        .join(', ') || undefined,
    encounters: encounters.map((encounter) => ({
      id: encounter.id || encounterLabel(encounter),
      label: encounterLabel(encounter),
    })),
    conditions: conditions
      .map((condition) => condition.code?.text || condition.code?.coding?.[0]?.display || '')
      .filter(Boolean),
  };
}

async function readPatient(
  organizationId: string,
  session: SmartPatientSession,
): Promise<FhirPatient> {
  if (session.patientId) {
    return fhirRead<FhirPatient>(organizationId, session, `Patient/${session.patientId}`);
  }
  const bundle = await fhirRead<Bundle<FhirPatient>>(organizationId, session, 'Patient?_count=1');
  const patient = bundle.entry?.find(
    (entry) => entry.resource?.resourceType === 'Patient',
  )?.resource;
  if (!patient?.id) {
    throw new Error('The sign-in did not include a patient chart.');
  }
  return patient;
}

async function search<T extends { resourceType?: string }>(
  organizationId: string,
  session: SmartPatientSession,
  resourceType: string,
  query: Record<string, string>,
): Promise<T[]> {
  const bundle = await fhirRead<Bundle<T>>(
    organizationId,
    session,
    `${resourceType}?${new URLSearchParams(query).toString()}`,
  );
  return (bundle.entry ?? [])
    .map((entry) => entry.resource)
    .filter((resource): resource is T => resource?.resourceType === resourceType);
}

async function fhirRead<T>(
  organizationId: string,
  session: SmartPatientSession,
  path: string,
): Promise<T> {
  const response = await fetch(
    deviceReachableUrl(`${session.fhirBase.replace(/\/$/, '')}/${path}`),
    {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        Accept: 'application/fhir+json',
      },
    },
  );
  if (response.status === 401) {
    await clearSmartSession(organizationId);
    throw new Error('The hospital sign-in expired.');
  }
  if (!response.ok) {
    throw new Error('The chart could not be opened.');
  }
  return (await response.json()) as T;
}

function patientLabel(patient: FhirPatient): string {
  const name = patient.name?.[0];
  const label = [...(name?.given ?? []), name?.family].filter(Boolean).join(' ');
  return label || name?.text || 'Your record';
}

function encounterLabel(encounter: FhirEncounter): string {
  const when = encounter.period?.start?.slice(0, 10);
  const reason = encounter.reasonCode?.[0]?.text?.trim();
  const status = encounter.status;
  return [when, reason || 'Visit', status].filter(Boolean).join(' · ');
}
