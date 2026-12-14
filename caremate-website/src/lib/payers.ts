/**
 * Landing content for /payers. Today a payer organisation claims its listing in
 * Care Portal, messages connected patients at no charge, and can subscribe to
 * Support Team so designated staff chat one to one. Group chat is part of the
 * Pro plan and above. Eligibility, benefits and claims workflows are planned.
 * Nothing here promises savings, clinical outcomes, claims processing or access
 * to member records. Voice and video are left out on purpose.
 */
import { CARE_PORTAL_URL } from '@/lib/brand';
import type { LandingContent } from '@/lib/landing';

const MAIL = 'mailto:hello@getcaremate.com';

export const PAYERS_LANDING: LandingContent = {
  path: '/payers',
  name: 'CareMate for payers',
  eyebrow: 'For payers and institutions',
  headline: 'Connected healthcare services for payers, insurers and institutions',
  summary:
    'Payers and institutions can explore CareMate as infrastructure for connected services, data exchange, and engagement with members who already use CareMate.',
  primaryCta: { label: 'Claim your organisation', to: `${CARE_PORTAL_URL}/claim?kind=payer` },
  secondaryCta: { label: 'Compare payer plans', to: '/payers/pricing' },
  layer: { to: '/platform', label: 'Platform' },
  panel: {
    heading: 'How a payer starts',
    intro: 'Messaging connected patients is free. Paid plans add Support Team seats and more.',
    steps: [
      {
        title: 'Claim your organisation',
        text: 'Claim or register your payer organisation in Care Portal and complete verification.',
      },
      {
        title: 'Message connected patients',
        text: 'Use the organisation inbox to message patients who have connected. It never requires a paid plan.',
      },
      {
        title: 'Add a Support Team',
        text: 'Subscribe so designated staff can chat one to one with connected patients.',
      },
      {
        title: 'Grow as your connections do',
        text: 'Move to a larger plan when you need more seats, provider partners or patients.',
      },
    ],
  },
  highlights: [
    { title: 'Free messaging', text: 'Organisation messages need no paid plan' },
    { title: 'Support Team plans', text: 'Monthly or yearly, billed in Naira' },
    { title: 'Patient consent', text: 'Members decide what is shared' },
  ],
  workflows: {
    eyebrow: 'What payers can do',
    heading: 'Engage the members who already use CareMate',
    intro:
      'CareMate gives payers a trusted way to reach connected patients today, and a path to wider partnerships as the platform grows.',
    items: [
      {
        title: 'Message connected patients',
        text: 'Message patients who have connected to your organisation, all or selected, from the organisation inbox. Replies come back in two-way threads.',
        to: '/integration/messaging',
        status: 'Live',
      },
      {
        title: 'Support Team one-to-one chat',
        text: 'Designated staff chat one to one with connected patients. The number of seats depends on the plan.',
        to: '/payers/pricing',
        status: 'Live',
      },
      {
        title: 'Care team group chat',
        text: 'On Pro and above, a patient, a payer and a provider can coordinate in one conversation.',
        to: '/payers/pricing',
      },
      {
        title: 'Patient connections',
        text: 'Members connect to your organisation from the CareMate app, and you approve the connection. A connection is a trusted link, not access to a record.',
        to: '/integration/care-portal',
        status: 'Live',
      },
      {
        title: 'Eligibility, benefits and claims',
        text: 'Workflows for eligibility, benefits and claims integration are planned. They are not available today.',
        status: 'Planned',
      },
      {
        title: 'Institutional partnerships',
        text: 'A broader partnership on connected services and data exchange starts with a conversation.',
        to: `${MAIL}?subject=CareMate%20partnership`,
      },
    ],
  },
  connections: {
    heading: 'Plans, portal and partnership',
    intro: 'Everything a payer needs to start, and the way to talk to us about more.',
    items: [
      {
        title: 'Payer plans',
        text: 'Support Team plans from free to enterprise, monthly or yearly.',
        to: '/payers/pricing',
      },
      {
        title: 'Care Portal',
        text: 'Where payers claim their organisation and manage staff and connections.',
        to: '/integration/care-portal',
      },
      {
        title: 'Messaging',
        text: 'How organisations and patients talk in two-way threads.',
        to: '/integration/messaging',
      },
      {
        title: 'Contact',
        text: 'Discuss an enterprise plan or a partnership.',
        to: '/contact',
      },
    ],
  },
  principles: {
    heading: 'How CareMate approaches payers',
    items: [
      {
        title: 'Consent decides access',
        text: 'Members decide what an organisation can see. A connection does not share a medical record.',
      },
      {
        title: 'Verified organisations',
        text: 'Payers are verified in Care Portal before they work with patients.',
      },
      {
        title: 'Billed separately',
        text: 'Payer plans are separate from provider plans and from patient Premium. Paid plans are billed in Naira through Paystack.',
      },
      {
        title: 'No promises about outcomes',
        text: 'CareMate does not promise savings or clinical outcomes, and it is not a claims processor today.',
      },
    ],
  },
  faq: {
    heading: 'About CareMate for payers',
    items: [
      {
        question: 'What does CareMate offer health insurers and payers?',
        answer:
          'Payers can claim their organisation in Care Portal, message the patients who have connected to them at no charge, and subscribe to Support Team plans so designated staff chat one to one with connected patients. Wider partnerships on connected services and data exchange start with a conversation.',
      },
      {
        question: 'Is messaging connected patients free for payers?',
        answer:
          'Yes. Messaging connected patients from the organisation inbox never requires a paid plan. Support Team plans add one-to-one chat for designated staff.',
      },
      {
        question: 'What is a Support Team plan?',
        answer:
          'Support Team is the paid payer plan. It lets designated staff chat one to one with connected patients, within the seat limit of the plan. Pro and above also adds group chat between a patient, a payer and a provider.',
      },
      {
        question: 'How are payer plans billed?',
        answer:
          'Paid plans are billed monthly or yearly in Naira through Paystack, and checkout runs in Care Portal. Enterprise is arranged with the CareMate team.',
      },
      {
        question: 'Can a payer see members’ medical records?',
        answer:
          'No. A connection is a trusted link between a member and an organisation. What an organisation can see depends on what the member chooses to share.',
      },
      {
        question: 'Does CareMate process claims or check eligibility?',
        answer:
          'Not today. Eligibility, benefits and claims workflows are planned and are not available. CareMate does not promise savings or clinical outcomes.',
      },
    ],
  },
  closing: {
    heading: 'Talk to us about partnering',
    text: 'Start with a free payer organisation, or discuss an enterprise plan or a wider partnership.',
    secondary: {
      label: 'Discuss a partnership',
      to: `${MAIL}?subject=CareMate%20partnership`,
    },
  },
};
