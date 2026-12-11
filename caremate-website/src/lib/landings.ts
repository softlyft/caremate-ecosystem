import { EHR_LANDING } from '@/lib/ehr';
import type { LandingContent } from '@/lib/landing';
import { LAB_LANDING } from '@/lib/lab';
import { PATIENT_LANDING } from '@/lib/patient';
import { INTEGRATION_LANDING, INTELLIGENCE_LANDING, INTEROPERABILITY_LANDING } from '@/lib/layers';

export type LandingKey = 'ehr' | 'lab' | 'integration' | 'interoperability' | 'intelligence' | 'patient';

export const LANDINGS: Record<LandingKey, LandingContent> = {
  ehr: EHR_LANDING,
  lab: LAB_LANDING,
  integration: INTEGRATION_LANDING,
  interoperability: INTEROPERABILITY_LANDING,
  intelligence: INTELLIGENCE_LANDING,
  patient: PATIENT_LANDING,
};
