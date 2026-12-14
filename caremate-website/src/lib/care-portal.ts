/**
 * Landing content for Care Portal. Read by the page, the SEO data, and the
 * prerender step. The four relationship capabilities come from
 * PROVIDER_CAPABILITIES so the homepage, /providers and this page stay in step.
 *
 * Care Portal is the organisation's relationship and engagement layer: it is
 * not an EHR, it does not hold the clinical record, and patient consent decides
 * what any organisation can see. Developer API access is in beta and the SMART
 * on FHIR flow has been tested with a compatible application and sandbox.
 */
import { CARE_PORTAL_URL, PROVIDER_CAPABILITIES } from '@/lib/brand';
import type { LandingContent } from '@/lib/landing';

export const CARE_PORTAL_LANDING: LandingContent = {
  path: '/integration/care-portal',
  name: 'Care Portal',
  eyebrow: 'CareMate Care Portal',
  headline: 'One portal for organisations that connect and build on CareMate',
  summary:
    'Care Portal is how a verified organisation works with CareMate. Healthcare providers, payers, startups and other third-party organisations use it to manage staff, connect with patients, and integrate or build on the platform.',
  primaryCta: { label: 'Open Care Portal', to: CARE_PORTAL_URL },
  secondaryCta: { label: 'Explore for providers', to: '/providers' },
  layer: { to: '/integration', label: 'Integration' },
  panel: {
    heading: 'How an organisation gets started',
    intro: 'Every organisation is verified, and patient consent still decides what it can see.',
    steps: [
      {
        title: 'Register or claim your listing',
        text: 'Create your organisation, or claim the listing that already exists for it.',
      },
      {
        title: 'Complete verification',
        text: 'Verified organisations can accept connection requests from patients in the app.',
      },
      {
        title: 'Add your staff',
        text: 'Invite colleagues and give each person a portal role.',
      },
      {
        title: 'Connect with patients, or integrate',
        text: 'Work with the patients who connect to you, or register an app or a system to build on CareMate.',
      },
    ],
  },
  highlights: [
    { title: 'Verified organisations', text: 'Providers, payers and partners' },
    { title: 'Patient consent', text: 'Patients decide what you can see' },
    { title: 'Not an EHR', text: 'Your clinical systems stay yours' },
  ],
  workflows: {
    eyebrow: 'What Care Portal does',
    heading: 'The relationship and integration layer for your organisation',
    intro:
      'Hospitals, clinics, pharmacies and labs keep their own clinical systems. Care Portal is how they connect with CareMate patients, and how any organisation integrates or builds on CareMate.',
    items: [
      ...PROVIDER_CAPABILITIES.map((item) => ({ title: item.title, text: item.description })),
      {
        title: 'Staff and roles',
        text: 'Add staff, give each person a portal role, and keep the organisation profile and locations up to date.',
      },
      {
        title: 'Integrations',
        text: 'Register an app for the Developer API, or register your own EHR or laboratory system so a connected patient can retrieve their chart through SMART on FHIR.',
        to: '/integration/developer-api',
      },
    ],
  },
  extra: {
    eyebrow: 'Who uses it',
    heading: 'Built for the organisations around the patient',
    intro:
      'The same verified organisation can connect with patients and integrate with the platform.',
    items: [
      {
        title: 'Healthcare providers',
        text: 'Hospitals, clinics, pharmacies and laboratories connect with CareMate patients through connections, documents, messages and appointment requests.',
        to: '/providers',
      },
      {
        title: 'Payers',
        text: 'Message and coordinate with the patients who have connected to the organisation, with Support Team plans for payers.',
        to: '/payers/pricing',
      },
      {
        title: 'Startups and technology partners',
        text: 'Register for the Developer API, or register a FHIR endpoint, to integrate or build on CareMate.',
        to: '/developers',
      },
    ],
  },
  connections: {
    heading: 'Guides, plans and APIs',
    intro: 'Where to go once you know how your organisation will use Care Portal.',
    items: [
      {
        title: 'Developer API',
        text: 'Programmatic access for verified organisations, in beta.',
        to: '/integration/developer-api',
      },
      {
        title: 'Provider guide',
        text: 'A walkthrough of Care Portal for provider teams.',
        to: '/docs/providers',
      },
      {
        title: 'Provider plans',
        text: 'Plans and pricing for providers.',
        to: '/providers/pricing',
      },
      {
        title: 'Payer plans',
        text: 'Plans and pricing for payers, including a free tier.',
        to: '/payers/pricing',
      },
    ],
  },
  principles: {
    heading: 'What Care Portal is, and is not',
    items: [
      {
        title: 'A relationship layer',
        text: 'Care Portal manages who you are, who your staff are, and which patients have connected. It is not an EHR.',
      },
      {
        title: 'Clinical systems stay yours',
        text: 'Clinical records belong in your own system or in CareMate EHR and LIS. Care Portal does not become the chart.',
      },
      {
        title: 'Consent decides access',
        text: 'A connection is a trusted link between a patient and an organisation. What an organisation can see depends on what the patient shares.',
      },
      {
        title: 'Two separate integration paths',
        text: 'Building on CareMate and connecting your own EHR or LIS use separate connections and permissions.',
      },
    ],
  },
  faq: {
    heading: 'About CareMate Care Portal',
    items: [
      {
        question: 'What is CareMate Care Portal?',
        answer:
          'Care Portal is the web portal where a verified organisation works with CareMate. It manages staff and patient connections, supports messages, documents and appointment requests, and is where an organisation registers to integrate or build on the platform.',
      },
      {
        question: 'Who can use Care Portal?',
        answer:
          'Healthcare providers, payers, startups and other third-party organisations that connect with CareMate patients or integrate and build on CareMate. Each organisation is verified before it can work with patients.',
      },
      {
        question: 'Is Care Portal an EHR?',
        answer:
          'No. Care Portal is a relationship and engagement layer. Clinical records and workflows stay in your own system or in CareMate EHR and LIS, which are separate products.',
      },
      {
        question: 'How does an organisation get verified?',
        answer:
          'An organisation registers, or claims the listing that already exists for it, and completes verification. Verified organisations can accept connection requests from patients in the CareMate app.',
      },
      {
        question: 'Can an organisation see a patient’s medical records through Care Portal?',
        answer:
          'No, not by default. A connection is a trusted link between a patient and an organisation, and no clinical data is shared until the patient agrees. Patient consent decides what any organisation can see.',
      },
      {
        question: 'How do startups and other partners integrate with CareMate?',
        answer:
          'They register in Care Portal, then create an app for the Developer API, which is in beta, or register their own EHR or laboratory system so a connected patient can retrieve their chart through SMART on FHIR.',
      },
    ],
  },
  closing: {
    heading: 'Bring your organisation onto CareMate',
    text: 'Register your organisation, get verified, and connect with patients or start building.',
    secondary: { label: 'Read the provider guide', to: '/docs/providers' },
  },
};
