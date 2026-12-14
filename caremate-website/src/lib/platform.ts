export type ProductStatus = 'Live' | 'Beta' | 'Tested' | 'Planned' | 'In development';

export type PlatformLayerId = 'integration' | 'interoperability' | 'intelligence' | 'patient';

export type PlatformEmbed = 'patient' | 'provider';

export type PlatformLink = {
  to: string;
  label: string;
};

export type PlatformPage = {
  path: string;
  /** Short name used in menus and cards. */
  name: string;
  layer: PlatformLayerId | 'platform' | 'audience';
  eyebrow: string;
  headline: string;
  summary: string;
  paragraphs: string[];
  audience?: string;
  status?: ProductStatus;
  seoTitle: string;
  seoDescription: string;
  links: PlatformLink[];
  /** Render an existing homepage section on this page as well. */
  embed?: PlatformEmbed;
  /** Show a card on the homepage product row. */
  homeCard?: boolean;
  /** Product visual beside the page introduction. */
  visual?: 'app';
  /** Render a dedicated landing page component instead of the generic page. */
  landing?: 'ehr' | 'lab' | 'integration' | 'interoperability' | 'intelligence' | 'patient' | 'developerApi' | 'developers' | 'carePortal' | 'payers' | 'patients' | 'openSource';
};

export const PLATFORM_LAYERS: {
  id: PlatformLayerId;
  name: string;
  path: string;
  summary: string;
  detail: string;
}[] = [
  {
    id: 'integration',
    name: 'Integration',
    path: '/integration',
    summary: 'Connect people, providers and applications.',
    detail: 'Patient app, Care Portal, developer API and connected services.',
  },
  {
    id: 'interoperability',
    name: 'Interoperability',
    path: '/interoperability',
    summary: 'Connect healthcare systems and information.',
    detail: 'EHR, laboratory information systems, standards-based exchange and the interoperability gateway.',
  },
  {
    id: 'intelligence',
    name: 'Intelligence',
    path: '/intelligence',
    summary: 'Make connected health information more useful.',
    detail: 'Health insights, analytics and future intelligent health experiences.',
  },
];

export const RESOURCE_LINKS: PlatformLink[] = [
  { to: '/docs', label: 'Docs' },
  { to: '/articles', label: 'Articles' },
  { to: '/ccn', label: 'Community' },
  { to: '/docs/patient', label: 'Patient guide' },
  { to: '/docs/community', label: 'Community guide' },
  { to: '/docs/providers', label: 'Provider guide' },
];

export const PLAN_LINKS: PlatformLink[] = [
  { to: '/pricing', label: 'App pricing' },
  { to: '/providers/pricing', label: 'Provider plans' },
  { to: '/payers/pricing', label: 'Payer plans' },
];

export const LEGAL_LINKS: PlatformLink[] = [
  { to: '/security', label: 'Security' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms' },
  { to: '/refunds', label: 'Refunds' },
  { to: '/delete-account', label: 'Delete account' },
];

const CONTACT = 'mailto:hello@getcaremate.com';

export const PLATFORM_PAGES: PlatformPage[] = [
  {
    path: '/platform',
    name: 'Platform',
    layer: 'platform',
    eyebrow: 'Personal Health Intelligence Network',
    headline: 'One connected ecosystem. Three platform layers.',
    summary:
      'CareMate brings together the experiences people use, the systems healthcare organisations rely on, and the intelligence that can emerge from connected health information.',
    paragraphs: [
      'Health information and services are often fragmented across people, facilities, systems, and organisations. CareMate connects those participants through Integration, Interoperability, and Intelligence.',
      'Identity, consent, security, privacy, and audit run across every layer. Authorised data access depends on who the person is and what they have allowed.',
    ],
    seoTitle: 'Healthcare interoperability platform',
    seoDescription:
      'CareMate is a Personal Health Intelligence Network for Africa: integration, FHIR interoperability and planned intelligence, governed by patient consent.',
    links: [
      { to: '/integration', label: 'Explore Integration' },
      { to: '/interoperability', label: 'Explore Interoperability' },
      { to: '/intelligence', label: 'Explore Intelligence' },
    ],
  },
  {
    path: '/integration',
    name: 'Integration',
    layer: 'integration',
    eyebrow: 'Integration',
    headline: 'Connect people, providers and healthcare applications.',
    summary:
      'The CareMate integration layer brings together patient experiences, provider tools, and controlled developer access, creating practical ways for people and services to connect with the wider platform.',
    paragraphs: [
      'Patients can access and manage their health experience in one place. Providers use connected digital workflows and patient information they are allowed to see. Developers can build services on approved CareMate capabilities. Organisations connect approved services through controlled access.',
      'A registered application is not automatically connected to every patient. Access follows verification, permissions, and the patient’s consent.',
    ],
    landing: 'integration',
    seoTitle: 'Digital health integration platform',
    seoDescription:
      'CareMate Integration connects the patient app, Care Portal, messaging and the Developer API so people, providers and applications can work together.',
    links: [
      { to: '/integration/patient-app', label: 'Patient app' },
      { to: '/integration/care-portal', label: 'Care Portal' },
      { to: '/integration/developer-api', label: 'Developer API' },
      { to: '/integration/messaging', label: 'Messaging' },
      { to: '/providers', label: 'For providers' },
    ],
  },
  {
    path: '/integration/patient-app',
    name: 'Patient app',
    layer: 'integration',
    eyebrow: 'Integration',
    headline: 'A personal and family health app that works offline',
    summary:
      'The consumer mobile experience is the way a person enters the network: emergency details, nearby care, Learn, messages, family, and personal health tools.',
    paragraphs: [
      'The app is available now. It is offline-first, guest-friendly, and syncs when you are signed in.',
    ],
    audience: 'Patients, individuals, and families.',
    status: 'Live',
    landing: 'patient',
    homeCard: true,
    seoTitle: 'Personal and family health app',
    seoDescription:
      'The CareMate app for iOS and Android: an offline-first personal and family health app with an emergency profile, nearby care, health articles and trackers.',
    links: [
      { to: '/docs/patient', label: 'Patient guide' },
      { to: '/pricing', label: 'App pricing' },
      { to: '/articles', label: 'Health articles' },
    ],
  },
  {
    path: '/integration/care-portal',
    name: 'Care Portal',
    layer: 'integration',
    eyebrow: 'Integration',
    headline: 'One portal for organisations that connect and build on CareMate.',
    summary:
      'Care Portal is how a verified organisation works with CareMate. Healthcare providers, payers, startups and other third-party organisations use it to manage staff, connect with patients, and integrate or build on the platform.',
    paragraphs: [
      'Healthcare providers use Care Portal to connect with CareMate patients through connections, documents, messages, and appointment requests. Hospitals, clinics, pharmacies, and labs keep their own clinical systems, and the portal is the relationship and engagement layer.',
      'Payers use it to message and coordinate with connected patients. Startups and other third-party organisations use it to register for the Developer API and to register a FHIR endpoint. Every organisation is verified, and patient consent still decides what any organisation can see. Care Portal is not an EHR.',
    ],
    audience: 'Healthcare providers, payers, startups, and any third-party organisation integrating or building on CareMate.',
    status: 'Live',
    embed: 'provider',
    homeCard: true,
    landing: 'carePortal',
    seoTitle: 'Care Portal for organisations building on CareMate',
    seoDescription:
      'Care Portal connects providers, payers, startups and other organisations with CareMate patients and the platform, with verification and patient consent.',
    links: [
      { to: '/providers', label: 'Explore for providers' },
      { to: '/integration/developer-api', label: 'Developer API' },
      { to: '/docs/providers', label: 'Provider guide' },
      { to: '/providers/pricing', label: 'Provider plans' },
      { to: '/payers/pricing', label: 'Payer plans' },
    ],
  },
  {
    path: '/integration/developer-api',
    name: 'Developer API',
    layer: 'integration',
    eyebrow: 'Integration',
    headline: 'Build connected healthcare services with CareMate.',
    summary:
      'The CareMate Developer API gives approved organisations programmatic access to selected platform capabilities and authorised health information.',
    paragraphs: [
      'The API is in beta. A verified organisation registers an application, receives credentials, and calls only the capabilities that application is allowed to use. Patient consent still gates personal data. The API does not grant unrestricted access to patient records.',
      'Registration and verification happen in Care Portal. Public API monetisation exists as a platform capability. That is separate from a claim about a base of paying API customers.',
    ],
    audience: 'Developers, digital health startups, and technology partners.',
    status: 'Beta',
    homeCard: true,
    landing: 'developerApi',
    seoTitle: 'Healthcare developer API (beta)',
    seoDescription:
      'The CareMate Developer API is a beta healthcare API for verified organisations: reach connected patients with notices, messages and shared emergency profiles.',
    links: [
      { to: '/developers', label: 'For developers' },
      { to: `${CONTACT}?subject=CareMate%20developer%20access`, label: 'Request developer access' },
    ],
  },
  {
    path: '/integration/messaging',
    name: 'Messaging',
    layer: 'integration',
    eyebrow: 'Integration',
    headline: 'Messages between people and the organisations they connect to.',
    summary:
      'Messaging is a CareMate engagement capability used by the patient app and by authorised organisations.',
    paragraphs: [
      'Patients hear from connected clinics in their inbox, reply in-thread, and message practitioners at organisations they share.',
      'Organisations message connected patients, all or selected, and continue the conversation in two-way threads. Patients get a push when the organisation sends.',
    ],
    audience: 'Patients and connected organisations.',
    status: 'Live',
    seoTitle: 'Patient and provider messaging',
    seoDescription:
      'CareMate messaging connects patients with the clinics, laboratories and organisations they have agreed to hear from, in two-way threads.',
    links: [
      { to: '/integration/patient-app', label: 'Patient app' },
      { to: '/integration/care-portal', label: 'Care Portal' },
    ],
  },
  {
    path: '/interoperability',
    name: 'Interoperability',
    layer: 'interoperability',
    eyebrow: 'Interoperability',
    headline: 'Healthcare interoperability that connects systems and makes health information more useful',
    summary:
      'CareMate’s interoperability layer is designed to help healthcare organisations connect clinical applications and exchange structured health information through standards-based approaches.',
    paragraphs: [
      'CareMate EHR and CareMate LIS are the clinical and laboratory systems in this layer. An organisation that already has a system can register it for SMART on FHIR. The patient authorises the read. The clinical system keeps the operational record.',
      'SMART on FHIR has been tested with a compatible application and sandbox. That is not a claim that every hospital system is already connected in production.',
    ],
    landing: 'interoperability',
    seoTitle: 'Healthcare interoperability with FHIR',
    seoDescription:
      'CareMate interoperability connects EHR, laboratory systems and apps with HL7 FHIR R4 and SMART on FHIR, with patient consent deciding what moves.',
    links: [
      { to: '/ehr', label: 'EHR' },
      { to: '/lab', label: 'Laboratory information system' },
      { to: '/interoperability/gateway', label: 'Interoperability gateway' },
      { to: '/interoperability/fhir', label: 'FHIR and SMART on FHIR' },
      { to: '/interoperability/offline', label: 'Offline-capable workflows' },
    ],
  },
  {
    path: '/ehr',
    name: 'EHR',
    layer: 'interoperability',
    eyebrow: 'Interoperability',
    headline: 'A connected electronic health record for care delivery',
    summary:
      'CareMate EHR helps clinics, hospitals and other healthcare providers keep patient records and run everyday care workflows, on FHIR R4 and the same patient-authorised connections as the rest of CareMate.',
    paragraphs: [
      'It is for clinics, hospitals, and other healthcare providers that run care delivery on CareMate. The web application is deployed and available, and it currently requires an internet connection.',
      'CareMate EHR uses the same patient-authorised connection as an external EHR. Owning the software does not give Care Portal a back door into the chart.',
    ],
    audience: 'Clinics, hospitals, and other healthcare providers.',
    status: 'Live',
    homeCard: true,
    landing: 'ehr',
    seoTitle: 'EHR system for clinics and hospitals',
    seoDescription:
      'CareMate EHR is a web-based electronic health record for clinics and hospitals: patient records, orders and results on FHIR R4, connected to CareMate LIS.',
    links: [
      { to: '/interoperability', label: 'Interoperability' },
      { to: '/interoperability/fhir', label: 'FHIR and SMART on FHIR' },
      { to: `${CONTACT}?subject=CareMate%20EHR`, label: 'Talk to our team' },
    ],
  },
  {
    path: '/lab',
    name: 'Laboratory information system',
    layer: 'interoperability',
    eyebrow: 'Interoperability',
    headline: 'A laboratory information system connected to the care record',
    summary:
      'CareMate LIS helps laboratories manage test orders, samples and results, and connects laboratory information with CareMate EHR and the wider CareMate platform through open standards.',
    paragraphs: [
      'It is for independent laboratories and laboratory organisations that want structured results in a system that can exchange with other authorised CareMate services. The web application is deployed and available, and it currently requires an internet connection.',
    ],
    audience: 'Independent laboratories and laboratory organisations.',
    status: 'Live',
    homeCard: true,
    landing: 'lab',
    seoTitle: 'Laboratory information system (LIS) software',
    seoDescription:
      'CareMate LIS is a laboratory information system for test orders, samples, worklists and results, connected to CareMate EHR and the platform on FHIR R4.',
    links: [
      { to: '/interoperability', label: 'Interoperability' },
      { to: `${CONTACT}?subject=CareMate%20LIS`, label: 'Talk to our team' },
    ],
  },
  {
    path: '/interoperability/gateway',
    name: 'Interoperability gateway',
    layer: 'interoperability',
    eyebrow: 'Interoperability',
    headline: 'The exchange path between CareMate and clinical systems.',
    summary:
      'The gateway is the connective infrastructure for standards-based exchange, permission-aware access, and partner systems that have been approved.',
    paragraphs: [
      'What is in place today is SMART on FHIR, tested with a compatible application and sandbox, plus organisation registration of a FHIR endpoint in Care Portal. Secure access still depends on identity, permissions, and consent.',
      'External production integrations are not established as a broad live network. A system is connected when that integration has been verified, not because it appears on this page.',
    ],
    audience: 'Healthcare organisations and technology partners.',
    status: 'Tested',
    homeCard: true,
    seoTitle: 'Healthcare interoperability gateway',
    seoDescription:
      'The CareMate interoperability gateway provides standards-based, permission-aware exchange for approved partner systems. SMART on FHIR has been tested with a compatible application.',
    links: [
      { to: '/interoperability/fhir', label: 'FHIR and SMART on FHIR' },
      { to: '/open-source', label: 'Open source' },
      { to: '/providers', label: 'For providers' },
    ],
  },
  {
    path: '/interoperability/fhir',
    name: 'FHIR and SMART on FHIR',
    layer: 'interoperability',
    eyebrow: 'Interoperability',
    headline: 'Structured health data exchange with FHIR and SMART on FHIR.',
    summary:
      'CareMate uses HL7 FHIR R4 and SMART on FHIR so a patient can authorise an application to read their chart from a compatible clinical system.',
    paragraphs: [
      'The patient starts the authorisation. The organisation configures its system. The EHR authorisation server runs the sign-in. CareMate stores what the patient authorised.',
      'This flow has been tested with a compatible application and sandbox. It is not a production integration with every hospital system.',
    ],
    audience: 'Healthcare organisations and implementers.',
    status: 'Tested',
    seoTitle: 'FHIR R4 and SMART on FHIR',
    seoDescription:
      'CareMate uses FHIR R4 and SMART on FHIR for patient-authorised access to health information. The flow has been tested with a compatible application and sandbox.',
    links: [
      { to: '/interoperability/gateway', label: 'Interoperability gateway' },
      { to: '/ehr', label: 'EHR' },
      { to: '/open-source', label: 'Open source' },
    ],
  },
  {
    path: '/open-source',
    name: 'Open source',
    layer: 'interoperability',
    eyebrow: 'Open source',
    headline: 'The open source interoperability layer behind CareMate.',
    summary:
      'CareMate’s interoperability layer is built on Medplum and published as four repositories: the infrastructure, CareMate EHR, CareMate LIS, and a SMART on FHIR client for a patient’s own chart.',
    paragraphs: [
      'The repositories hold code and deployment templates, not patient data. Running them is the operator’s responsibility.',
    ],
    audience: 'Developers, implementers and healthcare organisations that want to host or build on the layer.',
    landing: 'openSource',
    seoTitle: 'Open source healthcare interoperability',
    seoDescription:
      'CareMate’s open source interoperability layer: Medplum hosting, EHR, laboratory information system and a SMART on FHIR patient client, on GitHub.',
    links: [
      { to: '/interoperability', label: 'Interoperability' },
      { to: '/interoperability/fhir', label: 'FHIR and SMART on FHIR' },
    ],
  },
  {
    path: '/interoperability/offline',
    name: 'Offline-capable workflows',
    layer: 'interoperability',
    eyebrow: 'Interoperability · Roadmap',
    headline: 'Designed for a more resilient future.',
    summary:
      'CareMate is planning offline-capable desktop workflows for facilities operating with unreliable connectivity.',
    paragraphs: [
      'EHR and LIS web applications are deployed and currently require internet connectivity. The direction is to validate workflows with connected clinics and laboratories, then develop offline-capable desktop versions for selected local workflows, with queued transactions that synchronise when a connection returns.',
      'Offline availability is planned for selected workflows. Some clinical information can become stale while disconnected. The patient app’s offline emergency profile and trackers are a separate, available product.',
    ],
    audience: 'Clinics and laboratories with unreliable connectivity.',
    status: 'Planned',
    seoTitle: 'Offline-capable EHR and LIS workflows',
    seoDescription:
      'Offline-capable desktop workflows for CareMate EHR and LIS are a planned direction for facilities with unreliable connectivity, not a released product.',
    links: [
      { to: '/ehr', label: 'EHR' },
      { to: '/lab', label: 'Laboratory information system' },
      { to: '/integration/patient-app', label: 'Patient app' },
    ],
  },
  {
    path: '/intelligence',
    name: 'Intelligence',
    layer: 'intelligence',
    eyebrow: 'Intelligence',
    headline: 'Turn connected health information into better understanding.',
    summary:
      'CareMate’s intelligence layer is the foundation for health trends, analytics, and future personalised experiences built on appropriately governed health information.',
    paragraphs: [
      'Useful understanding depends on data quality, context, consent, and responsible use. Connected data is not automatically complete or clinically validated. CareMate does not sell identifiable patient data, and this layer does not diagnose or recommend treatment.',
      'The products below are the direction of the layer. They are not live clinical-decision products.',
    ],
    landing: 'intelligence',
    seoTitle: 'Health intelligence platform (planned)',
    seoDescription:
      'CareMate Intelligence is the planned foundation for health insights, population analytics and preventive experiences on governed, consented health information.',
    links: [
      { to: '/intelligence/health-insights', label: 'Health insights' },
      { to: '/intelligence/analytics', label: 'Population and care analytics' },
      { to: '/intelligence/developer-services', label: 'Developer intelligence' },
      { to: '/intelligence/preventive-health', label: 'Preventive health' },
    ],
  },
  {
    path: '/intelligence/health-insights',
    name: 'Health insights',
    layer: 'intelligence',
    eyebrow: 'Intelligence · Roadmap',
    headline: 'Help people understand patterns in their health information.',
    summary:
      'Health insights is a future experience for individuals and families once their information is connected and they have chosen to see it that way.',
    paragraphs: [
      'It is planned. It is not a live diagnostic tool and it does not claim clinical outcomes.',
    ],
    audience: 'Patients and families.',
    status: 'Planned',
    homeCard: true,
    seoTitle: 'Personal health insights (planned)',
    seoDescription:
      'CareMate health insights is a planned experience to help people and families understand patterns in the health information they have connected.',
    links: [{ to: '/intelligence', label: 'Intelligence' }],
  },
  {
    path: '/intelligence/analytics',
    name: 'Population and care analytics',
    layer: 'intelligence',
    eyebrow: 'Intelligence · Roadmap',
    headline: 'Understand service patterns with governed data.',
    summary:
      'Population and care analytics is a potential set of tools for organisations to understand service patterns and care activity using appropriately governed data.',
    paragraphs: [
      'It is planned. It is not a live analytics product, and it is not a claim about payer savings or clinical outcomes.',
    ],
    audience: 'Healthcare organisations and institutional partners.',
    status: 'Planned',
    homeCard: true,
    seoTitle: 'Population health analytics (planned)',
    seoDescription:
      'CareMate population and care analytics is a planned capability for organisations to understand service patterns using appropriately governed health data.',
    links: [{ to: '/intelligence', label: 'Intelligence' }],
  },
  {
    path: '/intelligence/developer-services',
    name: 'Developer intelligence',
    layer: 'intelligence',
    eyebrow: 'Intelligence · Roadmap',
    headline: 'Future capabilities for specialised health experiences.',
    summary:
      'Developer intelligence services are future capabilities that developers can use, under the same verification and consent rules as the rest of the platform, to create specialised health experiences.',
    paragraphs: [
      'They are planned. They are not a live API for prediction, diagnosis, or treatment recommendations.',
    ],
    audience: 'Developers and digital health partners.',
    status: 'Planned',
    homeCard: true,
    seoTitle: 'Health developer intelligence (planned)',
    seoDescription:
      'CareMate developer intelligence services are a planned way for authorised developers to build specialised health experiences under the same consent rules.',
    links: [
      { to: '/integration/developer-api', label: 'Developer API' },
      { to: '/developers', label: 'For developers' },
    ],
  },
  {
    path: '/intelligence/preventive-health',
    name: 'Preventive health',
    layer: 'intelligence',
    eyebrow: 'Intelligence · Roadmap',
    headline: 'Act on relevant health information earlier.',
    summary:
      'Preventive health experiences are future tools that help people and providers act on relevant health information earlier.',
    paragraphs: [
      'They are planned. CareMate does not currently predict disease or provide autonomous clinical decisions.',
    ],
    audience: 'Patients, families, and healthcare providers.',
    status: 'Planned',
    seoTitle: 'Preventive health experiences (planned)',
    seoDescription:
      'CareMate preventive health experiences are a planned direction for acting earlier on connected health information, not a live clinical-decision product.',
    links: [{ to: '/intelligence', label: 'Intelligence' }],
  },
  {
    path: '/patients',
    name: 'For patients',
    layer: 'audience',
    eyebrow: 'For patients and families',
    headline: 'Organise personal and family health information.',
    summary:
      'Use CareMate to keep emergency details, nearby care, Learn, messages, and personal trackers together, including when you are offline.',
    paragraphs: [
      'The app is the patient entry point into the Personal Health Intelligence Network. Connecting a healthcare organisation, when you choose to, is how authorised clinical information can join that picture.',
    ],
    embed: 'patient',
    landing: 'patients',
    seoTitle: 'Health app for patients and families',
    seoDescription:
      'CareMate for patients and families: an offline-first app for emergency details, nearby care, health articles, messages, family profiles and health trackers.',
    links: [
      { to: '/integration/patient-app', label: 'Patient app' },
      { to: '/docs/patient', label: 'Patient guide' },
      { to: '/pricing', label: 'App pricing' },
    ],
  },
  {
    path: '/developers',
    name: 'For developers',
    layer: 'audience',
    eyebrow: 'For developers and partners',
    headline: 'Build healthcare experiences on a connected foundation.',
    summary:
      'Registered, verified organisations can use approved CareMate APIs and services to build or connect specialised applications, subject to permissions and platform requirements.',
    paragraphs: [
      'The Developer API is in beta. Access follows organisation verification and patient consent. There is no public unrestricted dataset.',
    ],
    audience: 'Developers, digital health startups, and technology partners.',
    landing: 'developers',
    seoTitle: 'Healthcare API for developers',
    seoDescription:
      'Build healthcare services on CareMate: a beta developer API, FHIR and SMART on FHIR for verified organisations, with patient consent on every call.',
    links: [
      { to: '/integration/developer-api', label: 'Developer API' },
      { to: `${CONTACT}?subject=CareMate%20developer%20access`, label: 'Request developer access' },
    ],
  },
  {
    path: '/payers',
    name: 'For payers and institutions',
    layer: 'audience',
    eyebrow: 'For payers and institutions',
    headline: 'Partner on connected healthcare services.',
    summary:
      'Payers and institutions can explore CareMate as infrastructure for connected services, data exchange, and engagement with members who already use CareMate.',
    paragraphs: [
      'Payer Support Team plans are available for health insurers and payers that message and coordinate with connected patients. A broader institutional partnership starts with a conversation. This page does not promise savings or clinical outcomes.',
    ],
    audience: 'Payers, insurers, and institutional partners.',
    landing: 'payers',
    seoTitle: 'Platform for payers and insurers',
    seoDescription:
      'CareMate for payers, HMOs and institutions: free messaging with connected patients, Support Team plans, and a path to wider partnerships.',
    links: [
      { to: '/payers/pricing', label: 'Payer plans' },
      { to: `${CONTACT}?subject=CareMate%20partnership`, label: 'Discuss a partnership' },
    ],
  },
  {
    path: '/contact',
    name: 'Contact',
    layer: 'audience',
    eyebrow: 'Contact',
    headline: 'Talk to CareMate.',
    summary:
      'Choose the conversation you want. These notes go to the CareMate team. Do not send medical records or other health information in the message.',
    paragraphs: [
      'Patients can also use the in-app account tools and the guides already on this site. Provider, developer, and partnership notes are read by SoftLyft.',
    ],
    seoTitle: 'Contact',
    seoDescription: 'Contact CareMate about the app, a provider deployment, developer access, or a partnership.',
    links: [
      { to: `${CONTACT}?subject=CareMate%20app`, label: 'App question' },
      { to: `${CONTACT}?subject=CareMate%20provider`, label: 'Provider or facility' },
      { to: `${CONTACT}?subject=CareMate%20developer%20access`, label: 'Developer access' },
      { to: `${CONTACT}?subject=CareMate%20partnership`, label: 'Payer or institution' },
    ],
  },
];

const pagesByPath = new Map(PLATFORM_PAGES.map((page) => [page.path, page]));

export function platformPage(path: string): PlatformPage | undefined {
  return pagesByPath.get(path);
}

export function pagesForLayer(layer: PlatformLayerId): PlatformPage[] {
  return PLATFORM_PAGES.filter((page) => page.layer === layer && page.path !== `/${layer}`);
}

export function homeProductCards(): PlatformPage[] {
  return PLATFORM_PAGES.filter((page) => page.homeCard);
}
