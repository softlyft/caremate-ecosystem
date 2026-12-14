/**
 * CareMate LIS landing page content. Read by the page, the SEO data, and the
 * prerender step. Workflow cards follow the screens shown in the product
 * artwork (orders, samples, worklist, results, patients, reports). Analyser,
 * inventory, quality-control, and regulatory claims are left out until they
 * are verified for this site.
 */
import type { LandingContent } from '@/lib/landing';

export const LAB_CONTACT = 'mailto:hello@getcaremate.com?subject=CareMate%20LIS';

const LAB_IMAGE = {
  webp: '/caremate-lab.webp',
  jpg: '/caremate-lab.jpg',
  width: 1754,
  height: 897,
  alt: 'CareMate Laboratory (LIS) on a laptop showing a dashboard with orders, tests in progress, completed tests and a list of recent tests. Around it: test ordering from the EHR and clinics, sample management, lab workflow and automation, results and reporting, quality control and compliance, and inventory and reagents. Beneath it, connections to the EHR, pharmacy, billing and claims, and HL7 FHIR interoperability.',
} as const;

export const LAB_FAQ = [
  {
    question: 'What is a laboratory information system (LIS)?',
    answer:
      'A laboratory information system (LIS) is software that manages a laboratory’s workflow: test orders, sample tracking, worklists and the release of results. CareMate LIS does this and connects results with CareMate EHR and the wider CareMate platform.',
  },
  {
    question: 'What is CareMate LIS?',
    answer:
      'CareMate LIS is a laboratory information system for independent laboratories and laboratory organisations. It handles test orders, samples, worklists and results, and it connects laboratory information with the wider CareMate platform.',
  },
  {
    question: 'Is CareMate LIS open source?',
    answer:
      'Yes. The CareMate LIS code is public on GitHub under the Apache 2.0 licence. It is built on the same Medplum foundation as CareMate EHR and works with a Medplum FHIR server, which you can host yourself with the CareMate infrastructure repository. Publishing the code is not a certification, and an organisation that runs it is responsible for its own security and compliance.',
  },
  {
    question: 'Is CareMate LIS live?',
    answer:
      'Yes. The CareMate LIS web application is deployed and available. It currently requires an internet connection. Offline-capable desktop workflows for selected laboratory and EHR workflows are planned and are not a released product.',
  },
  {
    question: 'Does CareMate LIS connect to CareMate EHR?',
    answer:
      'Yes. CareMate LIS sits next to CareMate EHR in the interoperability layer, so a laboratory request can start in the clinical record and results can return to it.',
  },
  {
    question: 'Does CareMate LIS use open standards?',
    answer:
      'CareMate is built on FHIR R4, and laboratory tests and observations are designed to use standard coding such as LOINC. Access for other applications follows SMART on FHIR with patient authorisation.',
  },
  {
    question: 'Can CareMate LIS connect to my analysers?',
    answer:
      'Analyser connections depend on your equipment and setup. Email the team with your instruments and workflow and we will confirm what is possible.',
  },
  {
    question: 'How does a laboratory get started?',
    answer:
      'Email hello@getcaremate.com with a few details about your laboratory. The CareMate team will talk through your workflows and onboarding.',
  },
] as const;

export const LAB_LANDING: LandingContent = {
  path: '/lab',
  name: 'CareMate LIS',
  eyebrow: 'CareMate Laboratory (LIS)',
  headline: 'A laboratory information system connected to the care record',
  summary:
    'CareMate LIS helps laboratories manage test orders, samples and results, and connects laboratory information with CareMate EHR and the wider CareMate platform through open standards.',
  primaryCta: { label: 'Talk to our team', to: LAB_CONTACT },
  layer: { to: '/interoperability', label: 'Interoperability' },
  secondaryCta: { to: '/ehr', label: 'See CareMate EHR' },
  image: LAB_IMAGE,
  highlights: [
    { title: 'Orders from the EHR', text: 'Receive test requests from CareMate EHR and from clinics' },
    { title: 'Samples to results', text: 'Follow each test from collection to a released result' },
    { title: 'Open standards', text: 'Built on FHIR R4 for sharing with authorised applications' },
  ],
  workflows: {
    eyebrow: 'Workflows',
    heading: 'The laboratory day, in one place',
    intro:
      'CareMate LIS is organised around how a laboratory works, from the moment a test is requested to the moment a result is released.',
    items: [
      {
        title: 'Test ordering',
        text: 'Receive test requests from CareMate EHR and from clinics, tied to the right patient.',
      },
      {
        title: 'Sample management',
        text: 'Record and track samples from collection through to testing.',
      },
      {
        title: 'Worklists',
        text: 'Give the team a clear queue of work, so every test has a next step.',
      },
      {
        title: 'Results',
        text: 'Enter, review and release results against the original request.',
      },
      {
        title: 'Patients',
        text: 'Keep patient details with each request, so results stay linked to the right person.',
      },
      {
        title: 'Reports',
        text: 'Produce reports for clinicians and for the people who run the laboratory.',
      },
    ],
  },
  connections: {
    heading: 'Part of the CareMate platform',
    intro:
      'The laboratory system sits in the interoperability layer, next to the EHR and the standards that let authorised applications connect.',
    items: [
      {
        title: 'CareMate EHR',
        text: 'Order tests from the clinical record and bring results back into it.',
        to: '/ehr',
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
        title: 'Interoperability',
        text: 'The layer of CareMate that connects records, laboratories and approved partner systems.',
        to: '/interoperability',
      },
      {
        title: 'Open source',
        text: 'The code for CareMate LIS is on GitHub, built on Medplum.',
        to: '/open-source',
      },
    ],
  },
  principles: {
    heading: 'Designed around how laboratories work',
    items: [
      {
        title: 'Results stay with the patient',
        text: 'Each result is designed to stay linked to the patient and the request it answers.',
      },
      {
        title: 'Standards first',
        text: 'Laboratory data is designed to use FHIR R4 and standard coding such as LOINC, so results can move to authorised applications without custom exports.',
      },
      {
        title: 'Each laboratory keeps its own records',
        text: 'Each organisation is designed to work in its own isolated space, and access to one laboratory does not imply access to another.',
      },
      {
        title: 'Permission and audit',
        text: 'Access follows role-based permissions and patient authorisation, and the system is designed to keep an audit trail.',
      },
    ],
  },
  faq: { heading: 'About CareMate LIS', items: LAB_FAQ },
  closing: {
    heading: 'Bring your laboratory onto CareMate LIS',
    text: 'Tell us about your laboratory and we will talk through your workflows, equipment and onboarding.',
    secondary: { to: '/ehr', label: 'Explore CareMate EHR' },
  },
};
