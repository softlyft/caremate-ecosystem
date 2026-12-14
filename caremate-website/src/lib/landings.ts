import { EHR_LANDING } from '@/lib/ehr';
import type { LandingContent } from '@/lib/landing';
import { CARE_PORTAL_LANDING } from '@/lib/care-portal';
import { DEVELOPER_API_LANDING } from '@/lib/developer-api';
import { DEVELOPERS_LANDING } from '@/lib/developers';
import { LAB_LANDING } from '@/lib/lab';
import { OPEN_SOURCE_LANDING } from '@/lib/open-source';
import { PATIENT_LANDING } from '@/lib/patient';
import { PATIENTS_LANDING } from '@/lib/patients';
import { PAYERS_LANDING } from '@/lib/payers';
import { INTEGRATION_LANDING, INTELLIGENCE_LANDING, INTEROPERABILITY_LANDING } from '@/lib/layers';

export type LandingKey = 'ehr' | 'lab' | 'integration' | 'interoperability' | 'intelligence' | 'patient' | 'developerApi' | 'developers' | 'carePortal' | 'payers' | 'patients' | 'openSource';

export const LANDINGS: Record<LandingKey, LandingContent> = {
  ehr: EHR_LANDING,
  lab: LAB_LANDING,
  integration: INTEGRATION_LANDING,
  interoperability: INTEROPERABILITY_LANDING,
  intelligence: INTELLIGENCE_LANDING,
  patient: PATIENT_LANDING,
  developerApi: DEVELOPER_API_LANDING,
  developers: DEVELOPERS_LANDING,
  carePortal: CARE_PORTAL_LANDING,
  payers: PAYERS_LANDING,
  patients: PATIENTS_LANDING,
  openSource: OPEN_SOURCE_LANDING,
};
