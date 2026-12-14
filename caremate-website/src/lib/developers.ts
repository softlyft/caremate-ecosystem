/**
 * Landing content for /developers, the door for developers, startups and
 * technology partners. It points to the Developer API and Care Portal and sets
 * out the two ways to work with CareMate. Status stays literal: the API is in
 * beta, SMART on FHIR has been tested with a compatible application and
 * sandbox, and developer intelligence services are planned. Nothing here
 * promises a marketplace, public data, certification or general availability.
 */
import type { LandingContent } from '@/lib/landing';

const MAIL = 'mailto:hello@getcaremate.com';

export const DEVELOPERS_LANDING: LandingContent = {
  path: '/developers',
  name: 'CareMate for developers',
  eyebrow: 'For developers and partners',
  headline: 'Build healthcare services on CareMate, with patient consent built in',
  summary:
    'Registered, verified organisations can use approved CareMate APIs and services to build or connect specialised applications, subject to permissions and platform requirements.',
  primaryCta: {
    label: 'Request developer access',
    to: `${MAIL}?subject=CareMate%20developer%20access`,
  },
  secondaryCta: {
    label: 'See the Developer API',
    to: '/integration/developer-api',
  },
  layer: { to: '/platform', label: 'Platform' },
  panel: {
    heading: 'From registration to a first call',
    intro:
      'Access follows verification and patient consent. There is no public unrestricted dataset.',
    steps: [
      {
        title: 'Register and verify your organisation',
        text: 'Create an organisation in Care Portal and complete verification.',
      },
      {
        title: 'Create an app',
        text: 'An owner or administrator creates the app and receives its credentials. The secret is shown once.',
      },
      {
        title: 'Switch on only what the app needs',
        text: 'Notices and messaging are permissions you turn on per app, and can turn off again.',
      },
      {
        title: 'Reach patients who connected to you',
        text: 'Calls reach approved connections and return only what the patient has consented to.',
      },
    ],
  },
  highlights: [
    { title: 'Verified access', text: 'Open to verified organisations' },
    { title: 'Consent-based', text: 'The patient decides what is shared' },
    {
      title: 'In beta',
      text: 'The Developer API is not yet generally available',
    },
  ],
  workflows: {
    eyebrow: 'What you can build',
    heading: 'Services that work with connected patients',
    intro:
      'These are the things CareMate supports today, with the status of each. Where a capability is still planned, it says so.',
    items: [
      {
        title: 'Visit and follow-up reminders',
        text: 'Send short notices to patients who have allowed notifications from your organisation.',
        to: '/integration/developer-api',
        status: 'Beta',
      },
      {
        title: 'Two-way patient messaging',
        text: 'Send a message to a connected patient and carry on the conversation in the thread they see in the app.',
        to: '/integration/messaging',
        status: 'Beta',
      },
      {
        title: 'Emergency-ready services',
        text: 'Read a patient’s emergency profile when they have chosen to share it with your organisation.',
        to: '/integration/developer-api',
        status: 'Beta',
      },
      {
        title: 'Senders for your own systems',
        text: 'Connect your EHR or another system so it can send notices and messages for your organisation.',
        to: '/integration/developer-api',
        status: 'Beta',
      },
      {
        title: 'Patient-side access to external records',
        text: 'Let a patient connect their CareMate account to an independent EHR or LIS through SMART on FHIR.',
        to: '/interoperability/fhir',
        status: 'Tested',
      },
      {
        title: 'A clinical system to build around',
        text: 'Run your clinic or laboratory on CareMate EHR and LIS, on the same patient-authorised connection.',
        to: '/ehr',
        status: 'Live',
      },
    ],
  },
  extra: {
    eyebrow: 'What to expect',
    heading: 'Straight answers about scope',
    intro: 'The platform is growing in stages. This is where things stand.',
    items: [
      {
        title: 'The API is in beta',
        text: 'Capabilities and access can change, and approval is by organisation. It is not generally available.',
        status: 'Beta',
      },
      {
        title: 'Some data is out of scope',
        text: 'The API does not return the clinical chart, documents, direct messages or care-coordination rooms.',
      },
      {
        title: 'Developer intelligence is planned',
        text: 'Insights and analytics for developers are planned and are not a released service.',
        to: '/intelligence/developer-services',
        status: 'Planned',
      },
    ],
  },
  connections: {
    heading: 'Where to go next',
    intro: 'Each of these covers one part of building on CareMate.',
    items: [
      {
        title: 'Developer API',
        text: 'What the beta API does and how access is kept narrow.',
        to: '/integration/developer-api',
      },
      {
        title: 'Care Portal',
        text: 'Where verified organisations register apps and manage patient connections.',
        to: '/integration/care-portal',
      },
      {
        title: 'FHIR and SMART on FHIR',
        text: 'The standards route for connecting an independent EHR or LIS.',
        to: '/interoperability/fhir',
      },
      {
        title: 'Interoperability',
        text: 'How EHR, laboratory systems and apps exchange information.',
        to: '/interoperability',
      },
    ],
  },
  principles: {
    heading: 'How CareMate approaches developers',
    items: [
      {
        title: 'Consent first',
        text: 'Personal data is shared only where the patient has agreed.',
      },
      {
        title: 'Verified organisations',
        text: 'Apps belong to organisations that have been verified in Care Portal.',
      },
      {
        title: 'Minimum data',
        text: 'Each call returns what the task needs and nothing more.',
      },
      {
        title: 'Honest status',
        text: 'Every capability is labelled live, beta, tested or planned, so you know what to build on.',
      },
    ],
  },
  faq: {
    heading: 'Questions from developers',
    items: [
      {
        question: 'Is there a CareMate API for developers?',
        answer:
          'Yes, in beta. A verified organisation can register an app in Care Portal and use the Developer API to reach its connected patients with notices and messages, and to read an emergency profile the patient has shared.',
      },
      {
        question: 'Who can get access to the CareMate API?',
        answer:
          'Verified organisations: providers, payers, startups and other technology partners with a Care Portal account. Individual developers work through the organisation they build for.',
      },
      {
        question: 'How do I get started?',
        answer:
          'Create your organisation in Care Portal, complete verification, and have an owner or administrator create an app. To ask about access or what you are building, contact the team.',
      },
      {
        question: 'Does CareMate support FHIR and SMART on FHIR?',
        answer:
          'Yes. CareMate uses HL7 FHIR R4, and SMART on FHIR lets a patient connect their CareMate account to an independent EHR or LIS. That flow has been tested with a compatible application and sandbox.',
      },
      {
        question: 'Is there a public dataset I can query?',
        answer:
          'No. There is no public unrestricted dataset. Every call is tied to a verified organisation, an approved patient connection and the patient’s consent.',
      },
      {
        question: 'What is the difference between building on CareMate and connecting my own EHR?',
        answer:
          'Building on CareMate means using CareMate’s patient connections through Care Portal and the Developer API. Connecting your own EHR or LIS means the record stays in your system and a patient connects to it through SMART on FHIR. The two use separate connections and permissions.',
      },
    ],
  },
  closing: {
    heading: 'Tell us what you are building',
    text: 'We will walk through verification, app setup and the permissions you need.',
    secondary: { label: 'About Care Portal', to: '/integration/care-portal' },
  },
};
