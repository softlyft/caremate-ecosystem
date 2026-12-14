/**
 * Landing content for the Developer API and the two ways an organisation can
 * work with CareMate. Read by the page, the SEO data, and the prerender step.
 *
 * Statements here follow what the platform API does today: a verified
 * organisation registers an app in Care Portal, exchanges its credentials for a
 * short-lived token, and reaches only patients with an approved connection.
 * Each personal-data call also needs a grant from the patient. Endpoint paths,
 * credentials and payload samples stay in the signed-in Care Portal docs. The
 * API is in beta. Nothing here promises a marketplace, certification, general
 * availability, or access to the clinical chart.
 */
import type { LandingContent } from '@/lib/landing';

const MAIL = 'mailto:hello@getcaremate.com';

export const DEVELOPER_API_LANDING: LandingContent = {
  path: '/integration/developer-api',
  name: 'CareMate Developer API',
  eyebrow: 'CareMate Developer API',
  status: 'Beta',
  headline: 'A healthcare API for organisations building on CareMate',
  summary:
    'A verified organisation registers an app in Care Portal and uses the API to reach the patients who have approved a connection: list them, send a notice or a message, and read an emergency profile when the patient has shared it.',
  primaryCta: {
    label: 'Request developer access',
    to: `${MAIL}?subject=CareMate%20developer%20access`,
  },
  secondaryCta: { label: 'About Care Portal', to: '/integration/care-portal' },
  layer: { to: '/integration', label: 'Integration' },
  panel: {
    heading: 'What is checked on every call',
    intro:
      'The API is narrow by design. A call goes through each of these before anything is returned.',
    steps: [
      {
        title: 'A verified organisation',
        text: 'Apps can only be created once the organisation is verified.',
      },
      {
        title: 'The app’s credentials',
        text: 'A client id and secret, exchanged for a token that lasts 15 minutes.',
      },
      {
        title: 'The app’s permissions',
        text: 'Notifications and messaging are switched on per app, and can be switched off at any time.',
      },
      {
        title: 'An approved patient connection',
        text: 'Only patients who approved this organisation can be reached.',
      },
      {
        title: 'The patient’s own grant',
        text: 'Notices, messages and emergency profiles each need the matching consent.',
      },
    ],
  },
  highlights: [
    {
      title: 'Verified organisations',
      text: 'Access follows verification in Care Portal',
    },
    {
      title: 'Patient consent',
      text: 'Personal data needs the patient’s own grant',
    },
    {
      title: 'Scoped access',
      text: 'Short-lived tokens and per-app permissions',
    },
  ],
  workflows: {
    eyebrow: 'What the API does',
    heading: 'Reach connected patients, within their consent',
    intro:
      'The beta API covers the organisation-to-patient capabilities that Care Portal already uses. It does not expose the clinical chart, documents, direct messages or care-coordination rooms.',
    items: [
      {
        title: 'Authenticate an app',
        text: 'Exchange the app’s client credentials for a bearer token that lasts 15 minutes. A token carries only the permissions the app currently has.',
      },
      {
        title: 'List connected patients',
        text: 'See the patients who approved a connection to your organisation: public CareMate id, display name and the consents they have given. No email, phone, date of birth, address or clinical record.',
      },
      {
        title: 'Send a notice',
        text: 'Place a short notice in a patient’s CareMate notification bell, with a push to their phone when one is available. Needs the patient’s Notifications grant.',
      },
      {
        title: 'Send a message',
        text: 'Start or continue a two-way thread with one connected patient. The patient replies in the app and your staff see the thread in Care Portal. Needs the patient’s messaging consent.',
      },
      {
        title: 'Read an emergency profile',
        text: 'Read blood group, allergies, conditions, insurance and emergency contacts, but only when the patient has chosen to share their emergency profile.',
      },
      {
        title: 'Manage apps in Care Portal',
        text: 'Owners and administrators create apps, replace secrets, switch an app off, and decide whether it may send notices or messages. A secret is shown once and stored only as a hash.',
        to: '/integration/care-portal',
      },
    ],
  },
  extra: {
    eyebrow: 'Choosing a path',
    heading: 'Two ways for an organisation to work with CareMate',
    intro:
      'Where the patient’s record lives decides which one fits. They use different connections and permissions, and they do not share one set of access rules.',
    items: [
      {
        title: 'Build on CareMate',
        text: 'For organisations that use CareMate as their technology foundation. The organisation registers and is verified, patients connect with their CareMate identity, and the organisation works with approved patients through Care Portal and this API.',
        to: '/integration/care-portal',
        status: 'Beta',
      },
      {
        title: 'Connect your own EHR or LIS',
        text: 'For organisations that run their own EHR or laboratory system as the record. A verified organisation registers that system, and a connected patient retrieves their own chart from it through SMART on FHIR.',
        to: '/interoperability/fhir',
        status: 'Tested',
      },
      {
        title: 'Use CareMate EHR and LIS',
        text: 'For clinics and laboratories that want the software as well. CareMate EHR and LIS use the same patient-authorised connection as any external system. Owning the software does not give Care Portal a back door into the chart.',
        to: '/ehr',
        status: 'Live',
      },
    ],
  },
  connections: {
    heading: 'Where the API fits',
    intro:
      'The API is one part of the integration layer. It works alongside the tools organisations and patients already use.',
    items: [
      {
        title: 'Care Portal',
        text: 'Where verified organisations register apps and manage staff, patient connections and consent.',
        to: '/integration/care-portal',
      },
      {
        title: 'Messaging',
        text: 'The two-way threads that messages sent through the API appear in.',
        to: '/integration/messaging',
      },
      {
        title: 'FHIR and SMART on FHIR',
        text: 'The standards route for a patient to connect an independent EHR or LIS.',
        to: '/interoperability/fhir',
      },
      {
        title: 'For developers',
        text: 'Start here if you are a startup or technology partner.',
        to: '/developers',
      },
    ],
  },
  principles: {
    heading: 'How access is kept narrow',
    items: [
      {
        title: 'Consent decides what is returned',
        text: 'A patient can revoke messaging, notifications or an emergency profile, and the next call is refused.',
      },
      {
        title: 'Verification comes first',
        text: 'An organisation that is not verified, or that loses verification, cannot get or keep a working app.',
      },
      {
        title: 'Narrow by design',
        text: 'The API returns the minimum a task needs. The clinical chart, documents and direct messages are not part of it.',
      },
      {
        title: 'Secrets stay secret',
        text: 'Client secrets are shown once, stored as a hash, and stop working as soon as they are replaced.',
      },
    ],
  },
  faq: {
    heading: 'About the CareMate Developer API',
    items: [
      {
        question: 'What is the CareMate Developer API?',
        answer:
          'It is a beta healthcare API for verified organisations. An app registered in Care Portal can list the patients connected to the organisation, send them notices and messages, and read an emergency profile the patient has chosen to share.',
      },
      {
        question: 'Who can use the Developer API?',
        answer:
          'Verified organisations with a Care Portal account: providers, payers, startups and other third parties building on CareMate. Registered apps are created by an owner or administrator of the organisation. To start, ask for developer access.',
      },
      {
        question: 'Does the API give access to patient records?',
        answer:
          'No. It does not return the clinical chart, documents, direct messages or care-coordination rooms. It returns a patient’s public id, display name and consents, and an emergency profile only when the patient has shared it.',
      },
      {
        question: 'How does authentication work?',
        answer:
          'An app exchanges its client id and secret for a bearer token that lasts 15 minutes. The token carries only the permissions the app currently has, and those are checked again on each call.',
      },
      {
        question: 'Does patient consent apply to every call?',
        answer:
          'Yes. Only patients with an approved connection can be reached, and sending a notice, sending a message or reading an emergency profile each needs the matching consent from the patient.',
      },
      {
        question: 'Is the Developer API generally available?',
        answer:
          'No. It is in beta, so capabilities and access can change. Public API monetisation exists as a platform capability, which is separate from any claim about paying API customers.',
      },
      {
        question: 'Is this the same as SMART on FHIR?',
        answer:
          'No. The Developer API is for an organisation’s own integration with its connected patients. SMART on FHIR is how a patient connects their CareMate account to an independent EHR or LIS. CareMate supports both, and the SMART flow has been tested with a compatible application and sandbox.',
      },
    ],
  },
  closing: {
    heading: 'Build on CareMate with consent built in',
    text: 'Tell us what you are building and we will walk through verification, app setup and the permissions you need.',
    secondary: { label: 'About Care Portal', to: '/integration/care-portal' },
  },
};
