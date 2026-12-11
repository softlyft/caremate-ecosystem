/**
 * CareMate patient app landing page content. Feature and tool copy comes from
 * the same lists the homepage used, so nothing is dropped. Pricing, store
 * rankings, and user counts are not claimed here.
 */
import { APP_STORE_URLS, CORE_FEATURES, MINI_APPS } from '@/lib/brand';
import type { LandingContent } from '@/lib/landing';

export const PATIENT_FAQ = [
  {
    question: 'Is there a health app that keeps my emergency information available offline?',
    answer:
      'Yes. The CareMate app keeps an emergency profile on your phone, with blood group, genotype, allergies, medications and emergency contacts, so you can open it without an internet connection and share it when it counts.',
  },
  {
    question: 'What is the CareMate app?',
    answer:
      'CareMate is a personal and family health app for iOS and Android. It keeps emergency details, nearby care, trusted health articles, messages and personal health trackers in one place.',
  },
  {
    question: 'Do I need an account?',
    answer:
      'No. You can open CareMate as a guest and browse Learn, Nearby care and your emergency card. A free account unlocks the personal health tools, sync, your Patient ID and family setup.',
  },
  {
    question: 'Does CareMate work offline?',
    answer:
      'Yes. The app is offline-first. Your emergency profile and trackers are on your phone, and trackers sync as a snapshot when you are connected and signed in.',
  },
  {
    question: 'Can I connect to my clinic or hospital?',
    answer:
      'You can connect with organisations that use CareMate when you choose to, and hear from them in your inbox. A patient can also authorise the app to read their chart from a compatible clinical system through SMART on FHIR. That flow has been tested with a compatible application and sandbox, and it is not a production integration with every hospital system.',
  },
  {
    question: 'What does Premium add?',
    answer:
      'Premium expands medication, checkup, immunization and family limits. See app pricing for plans.',
  },
  {
    question: 'Where do I download CareMate?',
    answer: 'CareMate is available on the App Store for iOS and on Google Play for Android.',
  },
] as const;

export const PATIENT_LANDING: LandingContent = {
  path: '/integration/patient-app',
  name: 'CareMate Patient App',
  eyebrow: 'CareMate Patient App',
  headline: 'A personal and family health app that works offline',
  summary:
    'The consumer mobile experience is the way a person enters the network: emergency details, nearby care, Learn, messages, family and personal health tools.',
  primaryCta: { label: 'Download for iOS', to: APP_STORE_URLS.ios },
  secondaryCta: { label: 'Get it on Android', to: APP_STORE_URLS.android },
  layer: { to: '/integration', label: 'Integration' },
  image: {
    webp: '/caremate-patient.webp',
    jpg: '/caremate-patient.jpg',
    width: 1199,
    height: 1312,
    alt: 'The CareMate patient app on a phone showing the home screen with a daily health insight, a health timeline and topics to browse. Around it: your health record, family health, health insights, learn, health timeline, prevention and screening, nearby care, and health apps.',
  },
  highlights: [
    { title: 'Offline-first', text: 'Essentials stay on your phone' },
    { title: 'Guest-friendly', text: 'Explore before you create an account' },
    { title: 'Signed-in sync', text: 'Backup and family tools when you are ready' },
  ],
  workflows: {
    eyebrow: 'Core app',
    heading: 'Everyday CareMate',
    intro:
      'The main tabs cover the moments that matter most, from an emergency card you can open without the internet, to finding care nearby and reading health content you trust.',
    items: [
      ...CORE_FEATURES.map((feature) => ({ title: feature.title, text: feature.description })),
      {
        title: 'Personal health tools',
        text: 'Focused trackers inside the Apps tab, for vitals, medication, checkups, periods, pregnancy and immunisation.',
      },
    ],
  },
  extra: {
    eyebrow: 'Mini-apps',
    heading: 'Personal health tools',
    intro:
      'Sign in to unlock focused trackers inside the Apps tab. Each tool works offline and can sync as a snapshot when you are connected.',
    items: MINI_APPS.map((app) => ({ title: app.name, text: app.description })),
  },
  connections: {
    heading: 'Learn more and connect',
    intro:
      'Guides, pricing and articles for people using CareMate, and Care Portal that organisations use to reach the patients who choose to connect.',
    items: [
      {
        title: 'Patient guide',
        text: 'How to set up and get the most from the CareMate app.',
        to: '/docs/patient',
      },
      {
        title: 'App pricing',
        text: 'Free to start, with Premium plans when you want more.',
        to: '/pricing',
      },
      {
        title: 'Health articles',
        text: 'Trusted health articles by category, also available in Learn.',
        to: '/articles',
      },
      {
        title: 'Care Portal',
        text: 'How providers and other organisations connect with the patients who choose to hear from them.',
        to: '/integration/care-portal',
      },
    ],
  },
  principles: {
    heading: 'Start light. Go deeper when you need to.',
    items: [
      {
        title: 'Open as a guest',
        text: 'Browse Learn, Nearby and your emergency card without signing up.',
      },
      {
        title: 'Create a free account',
        text: 'Unlock mini-apps, sync, Patient ID and family setup.',
      },
      {
        title: 'Upgrade when it helps',
        text: 'Premium expands medication, checkup, immunization and family limits.',
      },
    ],
  },
  faq: { heading: 'About the CareMate app', items: PATIENT_FAQ },
  closing: {
    heading: 'Carry your health context with you',
    text: 'Download CareMate and keep emergency details, care discovery and personal trackers in one place, ready even when you are offline.',
    secondary: { label: 'Get it on Android', to: APP_STORE_URLS.android },
  },
};
