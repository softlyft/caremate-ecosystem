/**
 * Landing content for /patients, the door for people and families. The product
 * detail lives on the patient app page; this page is about what a person
 * controls and how to start. Feature and tool copy comes from the same lists
 * as the homepage and the app page, so nothing is dropped. Pricing, ratings
 * and user counts are not claimed. SMART on FHIR is described as tested with a
 * compatible application and sandbox, not as a connection to every hospital.
 */
import { APP_STORE_URLS, CORE_FEATURES, MINI_APPS } from '@/lib/brand';
import type { LandingContent } from '@/lib/landing';

export const PATIENTS_LANDING: LandingContent = {
  path: '/patients',
  name: 'CareMate for patients',
  eyebrow: 'For patients and families',
  headline: 'Organise personal and family health information',
  summary:
    'Use CareMate to keep emergency details, nearby care, Learn, messages, and personal trackers together, including when you are offline.',
  primaryCta: { label: 'Download for iOS', to: APP_STORE_URLS.ios },
  secondaryCta: { label: 'Get it on Android', to: APP_STORE_URLS.android },
  layer: { to: '/platform', label: 'Platform' },
  panel: {
    heading: 'You decide what is shared',
    intro:
      'The app is your entry point into the Personal Health Intelligence Network. Nothing joins it unless you choose.',
    steps: [
      {
        title: 'Your emergency profile',
        text: 'Kept on your phone and shared when you choose, even without a connection.',
      },
      {
        title: 'The organisations you connect with',
        text: 'Connect a clinic or other organisation when you want to hear from it, and disconnect when you do not.',
      },
      {
        title: 'Your clinical records',
        text: 'Authorise the app to read your chart from a compatible clinical system through SMART on FHIR.',
      },
      {
        title: 'Your account',
        text: 'Start as a guest, create a free account when you are ready, and delete it whenever you want.',
      },
    ],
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
        title: 'Connect to your care',
        text: 'Connecting a healthcare organisation, when you choose to, is how authorised clinical information can join your picture.',
        to: '/integration/care-portal',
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
    heading: 'Learn more',
    intro: 'Guides, pricing and the full app overview.',
    items: [
      {
        title: 'Patient app',
        text: 'Everything the CareMate app includes, in one place.',
        to: '/integration/patient-app',
      },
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
  faq: {
    heading: 'Questions from patients and families',
    items: [
      {
        question: 'Is there a health app for me and my family?',
        answer:
          'CareMate is a personal and family health app for iOS and Android. It keeps emergency details, nearby care, trusted health articles, messages and personal health trackers in one place, with family profiles for the people you look after.',
      },
      {
        question: 'Is CareMate free?',
        answer:
          'Yes, there is a free plan. You can also open the app as a guest. Premium expands medication, checkup, immunization and family limits, and the plans are on the app pricing page.',
      },
      {
        question: 'Who can see my health information?',
        answer:
          'You decide. Your emergency profile and trackers are kept on your phone. An organisation hears from you only after you connect with it, and what it can see depends on what you share.',
      },
      {
        question: 'Does CareMate work without internet?',
        answer:
          'Yes. The app is offline-first, so your emergency profile and trackers are on your phone. Trackers sync as a snapshot when you are connected and signed in.',
      },
      {
        question: 'Can I see my hospital records in CareMate?',
        answer:
          'You can authorise the app to read your chart from a compatible clinical system through SMART on FHIR. That flow has been tested with a compatible application and sandbox. It is not a production connection to every hospital.',
      },
      {
        question: 'Can I delete my CareMate account?',
        answer:
          'Yes. You can delete your account in the app, or ask for it to be deleted. The delete account page explains what is removed.',
      },
    ],
  },
  closing: {
    heading: 'Carry your health context with you',
    text: 'Download CareMate and keep emergency details, care discovery and personal trackers in one place, ready even when you are offline.',
    secondary: { label: 'Get it on Android', to: APP_STORE_URLS.android },
  },
};
