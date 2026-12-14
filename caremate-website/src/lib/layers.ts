/**
 * Landing content for the three platform layers: Integration, Interoperability
 * and Intelligence. Read by the page, the SEO data, and the prerender step.
 * Status stays literal: Intelligence is planned, the Developer API is beta, and
 * SMART on FHIR has been tested with a compatible application and sandbox.
 * Nothing here claims certification, regulatory compliance, a broad live
 * network of connected systems, or clinical decision support.
 */
import type { LandingContent } from '@/lib/landing';

const MAIL = 'mailto:hello@getcaremate.com';

const PLATFORM_TAG = { to: '/platform', label: 'Platform' } as const;

/* ------------------------------------------------------------------ */
/* Integration                                                         */
/* ------------------------------------------------------------------ */

export const INTEGRATION_LANDING: LandingContent = {
  path: '/integration',
  name: 'CareMate Integration',
  eyebrow: 'CareMate Integration',
  headline: 'Connect people, providers and healthcare applications',
  summary:
    'The CareMate integration layer brings together patient experiences, provider tools and controlled developer access, creating practical ways for people and services to connect with the wider platform.',
  primaryCta: { label: 'Explore the patient app', to: '/integration/patient-app' },
  secondaryCta: { label: 'Developer API', to: '/integration/developer-api' },
  layer: PLATFORM_TAG,
  image: {
    webp: '/caremate-integration.webp',
    jpg: '/caremate-integration.jpg',
    width: 1752,
    height: 897,
    alt: 'CareMate Integration at the centre of a connected platform, built on APIs and connectors, interoperability on HL7 FHIR, and data exchange and orchestration. On the left: EHR, laboratory, pharmacy, payers and insurance, and other health systems. On the right: the patient app and personal health record, the provider portal, analytics and population health, and developer APIs.',
  },
  highlights: [
    { title: 'Patients and families', text: 'One place for their health experience' },
    { title: 'Providers', text: 'Connected workflows with the information they are allowed to see' },
    { title: 'Developers', text: 'Controlled access to approved capabilities' },
  ],
  workflows: {
    eyebrow: 'In this layer',
    heading: 'Ways to connect',
    intro:
      'Patients manage their health experience in one place. Providers use connected digital workflows. Developers build services on approved CareMate capabilities, and organisations connect approved services through controlled access.',
    items: [
      {
        title: 'Patient app',
        text: 'The consumer mobile experience: emergency details, nearby care, Learn, messages, family and personal health tools. Offline-first and guest-friendly.',
        to: '/integration/patient-app',
        status: 'Live',
      },
      {
        title: 'Care Portal',
        text: 'Where providers, payers, startups and other third-party organisations manage staff, patient connections and consent, and register to integrate or build on CareMate.',
        to: '/integration/care-portal',
        status: 'Live',
      },
      {
        title: 'Developer API',
        text: 'Programmatic access for approved organisations to selected platform capabilities and authorised health information.',
        to: '/integration/developer-api',
        status: 'Beta',
      },
      {
        title: 'Messaging',
        text: 'Two-way messages between people and the clinics, laboratories and organisations they have agreed to hear from.',
        to: '/integration/messaging',
        status: 'Live',
      },
      {
        title: 'For providers',
        text: 'Plans, guides and onboarding for clinics, hospitals, pharmacies and laboratories.',
        to: '/providers',
      },
      {
        title: 'For developers',
        text: 'Build healthcare experiences on a connected foundation, subject to permissions and platform requirements.',
        to: '/developers',
      },
    ],
  },
  connections: {
    heading: 'Connected to the rest of the platform',
    intro:
      'Integration is the layer people and applications use. It connects to clinical and laboratory systems through open standards in the interoperability layer.',
    items: [
      {
        title: 'CareMate EHR',
        text: 'The electronic health record for clinics and hospitals.',
        to: '/ehr',
      },
      {
        title: 'CareMate LIS',
        text: 'The laboratory information system for test orders, samples and results.',
        to: '/lab',
      },
      {
        title: 'FHIR and SMART on FHIR',
        text: 'Standards-based, patient-authorised access for compatible applications.',
        to: '/interoperability/fhir',
      },
      {
        title: 'Interoperability',
        text: 'The layer that connects healthcare systems and health information.',
        to: '/interoperability',
      },
    ],
  },
  principles: {
    heading: 'Access follows consent',
    items: [
      {
        title: 'Registered is not connected',
        text: 'A registered application is not automatically connected to every patient. Access follows verification, permissions and the patient’s consent.',
      },
      {
        title: 'Patients choose',
        text: 'Connecting a healthcare organisation is the patient’s decision, and it is how authorised clinical information can join their picture.',
      },
      {
        title: 'Verified organisations',
        text: 'Organisations are verified in Care Portal before they receive credentials or connect with patients.',
      },
      {
        title: 'Clinical systems stay in place',
        text: 'Hospitals, clinics, pharmacies and laboratories keep their own clinical systems. The portal handles connections, documents, messages and appointment requests.',
      },
    ],
  },
  faq: {
    heading: 'About CareMate Integration',
    items: [
      {
        question: 'What is a healthcare integration platform?',
        answer:
          'A healthcare integration platform connects the applications that people and organisations use, such as patient apps, provider portals and APIs, so information and workflows can move between them. CareMate Integration is that layer of the CareMate platform.',
      },
      {
        question: 'What is the CareMate integration layer?',
        answer:
          'It is the part of the CareMate platform that people, providers and applications use: the patient app, Care Portal, messaging and the Developer API.',
      },
      {
        question: 'Is the CareMate patient app available?',
        answer:
          'Yes. The patient app is available now. It is offline-first, guest-friendly, and syncs when you are signed in.',
      },
      {
        question: 'Is the Developer API available?',
        answer:
          'The Developer API is in beta. A verified organisation registers an application, receives credentials, and calls only the capabilities that application is allowed to use. Patient consent still gates personal data, and the API does not grant unrestricted access to patient records.',
      },
      {
        question: 'Can a connected application see every patient?',
        answer:
          'No. A registered application is not automatically connected to every patient. Access follows verification, permissions and the patient’s consent.',
      },
      {
        question: 'How does an organisation get started?',
        answer:
          'Email hello@getcaremate.com with a few details about your organisation. The CareMate team will talk through verification, access and onboarding.',
      },
    ],
  },
  closing: {
    heading: 'Connect your organisation to CareMate',
    text: 'Tell us what you want to build or connect and we will talk through verification, permissions and onboarding.',
    secondary: { label: 'Request developer access', to: `${MAIL}?subject=CareMate%20developer%20access` },
  },
};

/* ------------------------------------------------------------------ */
/* Interoperability                                                    */
/* ------------------------------------------------------------------ */

export const INTEROPERABILITY_LANDING: LandingContent = {
  path: '/interoperability',
  name: 'CareMate Interoperability',
  eyebrow: 'CareMate Interoperability',
  headline: 'Healthcare interoperability that connects systems and makes health information more useful',
  summary:
    'CareMate’s interoperability layer is designed to help healthcare organisations connect clinical applications and exchange structured health information through standards-based approaches.',
  primaryCta: { label: 'Explore CareMate EHR', to: '/ehr' },
  secondaryCta: { label: 'FHIR and SMART on FHIR', to: '/interoperability/fhir' },
  layer: PLATFORM_TAG,
  image: {
    webp: '/caremate-interop.webp',
    jpg: '/caremate-interop.jpg',
    width: 1752,
    height: 897,
    alt: 'CareMate Interoperability built on HL7 FHIR as the core standard, SMART on FHIR for apps and extensions, and interoperability services to connect, map, transform and exchange. On the left: EHR, laboratory, pharmacy, imaging and other health systems. On the right: the patient app and personal health record, the provider portal with shared clinical data, care continuity across facilities, and analytics and population health.',
  },
  highlights: [
    { title: 'Standards-based', text: 'HL7 FHIR R4 and SMART on FHIR' },
    { title: 'Patient-authorised', text: 'The patient authorises the read' },
    { title: 'Clinical systems', text: 'EHR and laboratory in one layer' },
  ],
  workflows: {
    eyebrow: 'In this layer',
    heading: 'Systems and standards',
    intro:
      'CareMate EHR and CareMate LIS are the clinical and laboratory systems in this layer. An organisation that already has a system can register it for SMART on FHIR. The patient authorises the read, and the clinical system keeps the operational record.',
    items: [
      {
        title: 'CareMate EHR',
        text: 'An electronic health record for clinics, hospitals and other healthcare providers, on FHIR R4.',
        to: '/ehr',
      },
      {
        title: 'Laboratory information system',
        text: 'Test orders, samples, worklists and results, connected to the record.',
        to: '/lab',
      },
      {
        title: 'Interoperability gateway',
        text: 'Standards-based exchange, permission-aware access and approved partner systems.',
        to: '/interoperability/gateway',
        status: 'Tested',
      },
      {
        title: 'FHIR and SMART on FHIR',
        text: 'A patient authorises an application to read their chart from a compatible clinical system.',
        to: '/interoperability/fhir',
        status: 'Tested',
      },
      {
        title: 'Offline-capable workflows',
        text: 'Offline-capable desktop workflows for facilities with unreliable connectivity.',
        to: '/interoperability/offline',
        status: 'Planned',
      },
      {
        title: 'Open source',
        text: 'The EHR, laboratory system, patient web client and hosting infrastructure are public on GitHub, built on Medplum.',
        to: '/open-source',
      },
      {
        title: 'Patient app',
        text: 'Patients can authorise the CareMate app to read their chart, with no special access path.',
        to: '/integration/patient-app',
      },
    ],
  },
  connections: {
    heading: 'Works with the other layers',
    intro:
      'Interoperability sits between the experiences people use and the intelligence that can emerge from connected information.',
    items: [
      {
        title: 'Integration',
        text: 'The patient app, Care Portal, messaging and Developer API.',
        to: '/integration',
      },
      {
        title: 'Intelligence',
        text: 'The planned foundation for health insights and analytics.',
        to: '/intelligence',
      },
      {
        title: 'Care Portal',
        text: 'Connections, documents, messages and appointment requests for verified organisations.',
        to: '/integration/care-portal',
      },
      {
        title: 'Developer API',
        text: 'Controlled access for approved organisations building on CareMate.',
        to: '/integration/developer-api',
      },
    ],
  },
  principles: {
    heading: 'Built on consent and standards',
    items: [
      {
        title: 'Patient consent decides what moves',
        text: 'The patient starts the authorisation. The organisation configures its system, and the EHR authorisation server runs the sign-in.',
      },
      {
        title: 'The clinical system keeps the record',
        text: 'CareMate stores what the patient authorised. The clinical system keeps the operational record.',
      },
      {
        title: 'Standards first',
        text: 'CareMate uses HL7 FHIR R4 and SMART on FHIR so structured information can move between compatible systems.',
      },
      {
        title: 'Clear about what is connected',
        text: 'SMART on FHIR has been tested with a compatible application and sandbox. That is not a claim that every hospital system is already connected in production.',
      },
    ],
  },
  faq: {
    heading: 'About CareMate Interoperability',
    items: [
      {
        question: 'What is healthcare interoperability?',
        answer:
          'Healthcare interoperability is the ability of different health information systems and applications to exchange and use patient information securely and consistently. CareMate does this with HL7 FHIR R4 and SMART on FHIR, with patient consent deciding what moves.',
      },
      {
        question: 'What are FHIR and SMART on FHIR?',
        answer:
          'FHIR (Fast Healthcare Interoperability Resources) is an HL7 standard for exchanging healthcare information electronically. SMART on FHIR is a standard way for an application to request authorised access to data in a FHIR-based record. CareMate uses both, and the patient-authorised flow has been tested with a compatible application and sandbox.',
      },
      {
        question: 'What is CareMate interoperability?',
        answer:
          'It is the layer of the CareMate platform that helps healthcare organisations connect clinical applications and exchange structured health information through standards-based approaches.',
      },
      {
        question: 'Which standards does CareMate use?',
        answer:
          'CareMate uses HL7 FHIR R4 and SMART on FHIR so a patient can authorise an application to read their chart from a compatible clinical system.',
      },
      {
        question: 'Is every hospital system connected to CareMate?',
        answer:
          'No. SMART on FHIR has been tested with a compatible application and sandbox. External production integrations are not established as a broad live network, and a system is connected when that integration has been verified.',
      },
      {
        question: 'Can an organisation with an existing EHR connect?',
        answer:
          'An organisation that already has a system can register its FHIR endpoint in Care Portal for SMART on FHIR. Secure access still depends on identity, permissions and the patient’s consent.',
      },
      {
        question: 'Does CareMate work offline?',
        answer:
          'The EHR and LIS web applications currently require an internet connection. Offline-capable desktop workflows for selected workflows are planned and are not a released product. The patient app’s offline emergency profile and trackers are a separate, available product.',
      },
      {
        question: 'How does an organisation get started?',
        answer:
          'Email hello@getcaremate.com with a few details about your systems. The CareMate team will talk through your workflows and onboarding.',
      },
    ],
  },
  closing: {
    heading: 'Connect your clinical systems',
    text: 'Tell us about your facility and the systems you use, and we will talk through what is possible.',
    secondary: { label: 'Interoperability gateway', to: '/interoperability/gateway' },
  },
};

/* ------------------------------------------------------------------ */
/* Intelligence                                                        */
/* ------------------------------------------------------------------ */

export const INTELLIGENCE_LANDING: LandingContent = {
  path: '/intelligence',
  name: 'CareMate Intelligence',
  eyebrow: 'CareMate Intelligence',
  status: 'Planned',
  headline: 'Turn connected health information into better understanding',
  summary:
    'CareMate’s intelligence layer is the foundation for health trends, analytics and future personalised experiences built on appropriately governed health information.',
  primaryCta: { label: 'Talk to our team', to: `${MAIL}?subject=CareMate%20Intelligence` },
  secondaryCta: { label: 'Explore the platform', to: '/platform' },
  layer: PLATFORM_TAG,
  image: {
    webp: '/caremate-intelligence.webp',
    jpg: '/caremate-intelligence.jpg',
    width: 1752,
    height: 897,
    alt: 'The planned CareMate Intelligence layer, built on data and analytics, AI and machine learning, and health intelligence services. On the left: EHR clinical data, laboratory results and diagnostics, pharmacy medications and adherence, population and public health data, and other health data. On the right: health insights for individuals and facilities, population health, preventive health, and clinical decision support.',
  },
  highlights: [
    { title: 'Governed data', text: 'Built on consent and responsible use' },
    { title: 'Health insights', text: 'For individuals and families' },
    { title: 'Analytics', text: 'For organisations and institutions' },
  ],
  workflows: {
    eyebrow: 'Direction',
    heading: 'Where this layer is heading',
    intro:
      'The experiences below are the direction of the layer. They are planned, and they are not live clinical-decision products.',
    items: [
      {
        title: 'Health insights',
        text: 'A future experience for individuals and families to understand patterns in their health information once it is connected.',
        to: '/intelligence/health-insights',
        status: 'Planned',
      },
      {
        title: 'Population and care analytics',
        text: 'Tools for organisations to understand service patterns and care activity using appropriately governed data.',
        to: '/intelligence/analytics',
        status: 'Planned',
      },
      {
        title: 'Developer intelligence',
        text: 'Future capabilities developers can use, under the same verification and consent rules, to create specialised health experiences.',
        to: '/intelligence/developer-services',
        status: 'Planned',
      },
      {
        title: 'Preventive health',
        text: 'Future tools that help people and providers act on relevant health information earlier.',
        to: '/intelligence/preventive-health',
        status: 'Planned',
      },
    ],
  },
  connections: {
    heading: 'Built on the layers below',
    intro:
      'Intelligence draws on health information that arrives through the integration and interoperability layers, with the patient’s consent.',
    items: [
      {
        title: 'Integration',
        text: 'The patient app, Care Portal, messaging and Developer API.',
        to: '/integration',
      },
      {
        title: 'Interoperability',
        text: 'Standards-based exchange between healthcare systems.',
        to: '/interoperability',
      },
      {
        title: 'CareMate EHR',
        text: 'Clinical records for clinics, hospitals and other providers.',
        to: '/ehr',
      },
      {
        title: 'CareMate LIS',
        text: 'Laboratory orders, samples and results.',
        to: '/lab',
      },
    ],
  },
  principles: {
    heading: 'Responsible by design',
    items: [
      {
        title: 'Quality, context and consent',
        text: 'Useful understanding depends on data quality, context, consent and responsible use.',
      },
      {
        title: 'Connected is not complete',
        text: 'Connected data is not automatically complete or clinically validated.',
      },
      {
        title: 'No sale of patient data',
        text: 'CareMate does not sell identifiable patient data.',
      },
      {
        title: 'Information, not diagnosis',
        text: 'This layer does not diagnose or recommend treatment.',
      },
    ],
  },
  faq: {
    heading: 'About CareMate Intelligence',
    items: [
      {
        question: 'What is health intelligence?',
        answer:
          'Health intelligence is the use of connected, governed health information to produce understanding, such as trends and insights. CareMate Intelligence is planned and is not a released product.',
      },
      {
        question: 'What is the CareMate intelligence layer?',
        answer:
          'It is the planned foundation for health trends, analytics and future personalised experiences built on appropriately governed health information.',
      },
      {
        question: 'Is CareMate Intelligence available?',
        answer:
          'Not yet. The intelligence layer is planned. The experiences on this page are the direction of the layer, and they are not live clinical-decision products.',
      },
      {
        question: 'Does CareMate diagnose conditions or recommend treatment?',
        answer:
          'No. CareMate does not currently predict disease or provide autonomous clinical decisions, and this layer does not diagnose or recommend treatment.',
      },
      {
        question: 'Does CareMate sell patient data?',
        answer: 'No. CareMate does not sell identifiable patient data.',
      },
      {
        question: 'Will developers be able to use intelligence services?',
        answer:
          'Developer intelligence services are planned. They would follow the same verification and consent rules as the rest of the platform, and they are not a live API today.',
      },
    ],
  },
  closing: {
    heading: 'Follow where CareMate Intelligence is heading',
    text: 'Talk to the team about the connected health information you work with and what you would like to understand from it.',
    secondary: { label: 'Explore the platform', to: '/platform' },
  },
};
