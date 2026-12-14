/**
 * CareMate EHR landing page content. Read by the page, the SEO data, and the
 * prerender step, so the text crawlers see matches what visitors see.
 * Status stays literal: the web application is live, and each workflow is
 * described as what it is designed to do. Nothing here claims certification,
 * regulatory compliance, or a specific hospital deployment.
 */
import type { LandingContent } from '@/lib/landing';

export const EHR_CONTACT = 'mailto:hello@getcaremate.com?subject=CareMate%20EHR';

export const EHR_IMAGE = {
  webp: '/caremate-ehr.webp',
  jpg: '/caremate-ehr.jpg',
  width: 1752,
  height: 897,
  alt: 'CareMate EHR on a laptop showing a patient summary with problems, medications, allergies and vitals. Around it: patient management, encounters and clinical notes, medications and prescribing, orders and results, care plans and follow-up, and reports and operations. Beneath it, connections to the laboratory information system, pharmacy, billing and claims, and FHIR interoperability.',
} as const;

export const EHR_HIGHLIGHTS = [
  { title: 'Built on FHIR R4', text: 'Standard records that can be shared with authorised applications' },
  { title: 'Patient-authorised access', text: 'The CareMate app connects on the same terms as any other app' },
  { title: 'Part of CareMate', text: 'Connected to the laboratory system and the wider platform' },
] as const;

export const EHR_MODULES = [
  {
    title: 'Patient management',
    text: 'Register patients and keep demographics and identifiers together. Registration is designed to work without a national ID or insurance, with self-pay and guardian details for children.',
  },
  {
    title: 'Encounters and clinical notes',
    text: 'Record consultations against the patient chart: vitals, diagnoses and clinical notes in one place.',
  },
  {
    title: 'Medications and prescribing',
    text: 'Document treatment plans and medication requests so the next clinician sees what was prescribed.',
  },
  {
    title: 'Orders and results',
    text: 'Request diagnostic investigations, including laboratory tests, and file results against the right patient and request.',
  },
  {
    title: 'Care plans and follow-up',
    text: 'Plan what happens after a visit and keep follow-up visible to the care team.',
  },
  {
    title: 'Reports and operations',
    text: 'Operational reporting for the people who run the facility.',
  },
] as const;

export const EHR_MODULES_NOTE =
  'Workflow availability depends on how your facility is set up. Ask the team which workflows are enabled for you.';

export const EHR_CONNECTIONS = [
  {
    title: 'Laboratory information system',
    text: 'Bring laboratory information into the clinical record with CareMate LIS.',
    to: '/lab',
  },
  {
    title: 'FHIR and SMART on FHIR',
    text: 'Standards-based, patient-authorised access for compatible applications.',
    to: '/interoperability/fhir',
  },
  {
    title: 'Interoperability gateway',
    text: 'Connect partner systems that do not speak FHIR natively.',
    to: '/interoperability/gateway',
  },
  {
    title: 'CareMate patient app',
    text: 'Patients can authorise the app to read their chart. It has no special access path.',
    to: '/integration/patient-app',
  },
  {
    title: 'Open source',
    text: 'The code for CareMate EHR is on GitHub, built on Medplum.',
    to: '/open-source',
  },
] as const;

export const EHR_PRINCIPLES = [
  {
    title: 'Each organisation keeps its own records',
    text: 'Each healthcare organisation is designed to work in its own isolated space. Access to one facility does not imply access to another.',
  },
  {
    title: 'Registration without barriers',
    text: 'Registration is designed so a patient can be registered without a national ID or health insurance, and a child can be registered with guardian details.',
  },
  {
    title: 'Standards first',
    text: 'Clinical data is stored as FHIR R4 resources, so records can move to authorised applications without custom exports.',
  },
  {
    title: 'Permission and audit',
    text: 'Access follows role-based permissions and patient authorisation, and the system is designed to keep an audit trail of access and clinical changes.',
  },
] as const;

export const EHR_FAQ = [
  {
    question: 'What is an electronic health record (EHR)?',
    answer:
      'An electronic health record (EHR) is a digital system that keeps a patient’s clinical information, such as demographics, encounters, medications, orders and results, in one place for the care team. CareMate EHR is a web-based EHR for clinics, hospitals and other healthcare providers.',
  },
  {
    question: 'What is CareMate EHR?',
    answer:
      'CareMate EHR is an electronic health record for clinics, hospitals and other healthcare providers. It keeps patient records and supports everyday care workflows, and it sits in the interoperability layer of the CareMate platform.',
  },
  {
    question: 'Is CareMate EHR live?',
    answer:
      'Yes. The CareMate EHR web application is deployed and available. It currently requires an internet connection.',
  },
  {
    question: 'Does CareMate EHR use FHIR?',
    answer:
      'Yes. CareMate EHR stores clinical data as FHIR R4 resources and supports SMART on FHIR for authorised applications. The patient-authorised SMART on FHIR flow has been tested with a compatible application and sandbox.',
  },
  {
    question: 'How is CareMate EHR different from Care Portal?',
    answer:
      'CareMate EHR holds the clinical record. Care Portal connects verified organisations with CareMate patients through connections, documents, messages and appointment requests. Care Portal is not an EHR.',
  },
  {
    question: 'Can patients see their records in the CareMate app?',
    answer:
      'A patient can authorise the CareMate app to read their chart through the same SMART on FHIR flow as any other application. The app has no special access path, and the flow is not a production integration with every hospital system.',
  },
  {
    question: 'Is CareMate EHR open source?',
    answer:
      'Yes. The CareMate EHR code is public on GitHub under the Apache 2.0 licence. It is built on Medplum’s open source provider app and works with a Medplum FHIR server, which you can host yourself with the CareMate infrastructure repository. Publishing the code is not a certification, and an organisation that runs it is responsible for its own security and compliance.',
  },
  {
    question: 'Does CareMate EHR work offline?',
    answer:
      'Not yet. The web application needs an internet connection. Offline-capable desktop workflows for selected EHR and laboratory workflows are planned, and they are not a released product.',
  },
  {
    question: 'How does a clinic get started?',
    answer:
      'Email hello@getcaremate.com with a few details about your facility. The CareMate team will talk through your workflows and onboarding.',
  },
] as const;

export const EHR_LANDING: LandingContent = {
  path: '/ehr',
  name: 'CareMate EHR',
  eyebrow: 'CareMate EHR',
  headline: 'A connected electronic health record for care delivery',
  summary:
    'CareMate EHR helps clinics, hospitals and other healthcare providers keep patient records and run everyday care workflows, on FHIR R4 and the same patient-authorised connections as the rest of CareMate.',
  primaryCta: { label: 'Talk to our team', to: EHR_CONTACT },
  layer: { to: '/interoperability', label: 'Interoperability' },
  secondaryCta: { to: '/interoperability/fhir', label: 'FHIR and SMART on FHIR' },
  image: EHR_IMAGE,
  highlights: EHR_HIGHLIGHTS,
  workflows: {
    eyebrow: 'Workflows',
    heading: 'Everyday clinical work, in one record',
    intro:
      'CareMate EHR is organised around the work a clinic does each day, from registering a patient to following up after a visit.',
    items: EHR_MODULES,
  },
  connections: {
    heading: 'Part of the CareMate platform',
    intro:
      'The EHR sits in the interoperability layer, next to the laboratory system and the standards that let authorised applications connect.',
    items: EHR_CONNECTIONS,
  },
  principles: { heading: 'Designed around how care is delivered', items: EHR_PRINCIPLES },
  faq: { heading: 'About CareMate EHR', items: EHR_FAQ },
  closing: {
    heading: 'Bring your facility onto CareMate EHR',
    text: 'Tell us about your clinic or hospital and we will talk through your workflows and onboarding.',
    secondary: { to: '/integration/care-portal', label: 'Explore Care Portal' },
  },
};
