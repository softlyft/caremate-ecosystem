/**
 * The open source repositories behind CareMate's interoperability layer, and
 * the landing page that presents them. Repository facts come from the
 * repositories themselves. A licence is stated only where the repository
 * carries one. The repositories hold code and deployment templates: no patient
 * data and no CareMate credentials. Running them is the operator's
 * responsibility, and nothing here is a certification or compliance claim.
 */
import type { LandingContent } from '@/lib/landing';

export const GITHUB_ORG_URL = 'https://github.com/softlyft';

export const APACHE_LICENSE_URL = 'https://www.apache.org/licenses/LICENSE-2.0';

export type OpenSourceRepo = {
  /** Product or role name shown on cards. */
  name: string;
  /** GitHub repository name under the softlyft organisation. */
  repo: string;
  url: string;
  /** One-line description, also used in structured data. */
  description: string;
  language: 'HCL' | 'TypeScript';
  /** SPDX-style label, set only when the repository has a LICENSE file. */
  license?: 'Apache-2.0';
};

const repoUrl = (repo: string) => `${GITHUB_ORG_URL}/${repo}`;

export const OPEN_SOURCE_REPOS: readonly OpenSourceRepo[] = [
  {
    name: 'Interoperability infrastructure',
    repo: 'caremate-interop-infrastructure',
    url: repoUrl('caremate-interop-infrastructure'),
    description:
      'Terraform and Docker Compose for hosting the official Medplum server on one AWS Lightsail machine. Bucket names, region, hostnames and credentials are variables, so you deploy it in your own AWS account.',
    language: 'HCL',
    license: 'Apache-2.0',
  },
  {
    name: 'CareMate EHR',
    repo: 'caremate-ehr',
    url: repoUrl('caremate-ehr'),
    description:
      'The CareMate EHR web app for clinics, hospitals and other healthcare providers, built on Medplum’s open source provider app and a Medplum FHIR server.',
    language: 'TypeScript',
    license: 'Apache-2.0',
  },
  {
    name: 'CareMate LIS',
    repo: 'caremate-lab',
    url: repoUrl('caremate-lab'),
    description:
      'CareMate laboratory operations for independent diagnostic laboratories, built on the same Medplum foundation as CareMate EHR.',
    language: 'TypeScript',
    license: 'Apache-2.0',
  },
  {
    name: 'Patient web client',
    repo: 'caremate-patient-web',
    url: repoUrl('caremate-patient-web'),
    description:
      'A SMART on FHIR client for a patient’s own chart. It is a public client that signs in with PKCE and asks for the patient’s own launch context and read access to their own records.',
    language: 'TypeScript',
    license: 'Apache-2.0',
  },
];

export const OPEN_SOURCE_LANDING: LandingContent = {
  path: '/open-source',
  name: 'CareMate open source',
  eyebrow: 'Open source',
  headline: 'The open source interoperability layer behind CareMate',
  summary:
    'CareMate’s interoperability layer is built on Medplum, an open source FHIR platform, and published as four repositories: the infrastructure to host the server, CareMate EHR, CareMate LIS, and a SMART on FHIR client for a patient’s own chart.',
  primaryCta: { label: 'View on GitHub', to: GITHUB_ORG_URL },
  secondaryCta: { label: 'Interoperability', to: '/interoperability' },
  layer: { to: '/interoperability', label: 'Interoperability' },
  panel: {
    heading: 'How the four repositories fit',
    intro: 'They work together, and each can be read, run and changed on its own.',
    steps: [
      {
        title: 'Host a FHIR server',
        text: 'The infrastructure repository deploys the official Medplum server, database and web server on your own AWS account.',
      },
      {
        title: 'Run CareMate EHR and LIS',
        text: 'The EHR and the laboratory information system are web apps that work against that server.',
      },
      {
        title: 'Let a patient read their own chart',
        text: 'The patient web client signs a patient in with SMART on FHIR so they can read their own records.',
      },
    ],
  },
  highlights: [
    { title: 'Built on Medplum', text: 'An open source FHIR platform' },
    { title: 'Self-hostable', text: 'Deploy in your own AWS account' },
    { title: 'FHIR R4', text: 'With SMART on FHIR for patient access' },
  ],
  workflows: {
    eyebrow: 'The repositories',
    heading: 'Four repositories, one interoperability layer',
    intro:
      'Each repository is on GitHub under the softlyft organisation. Read the code, deploy it, or build on it.',
    items: OPEN_SOURCE_REPOS.map((repo) => ({
      title: repo.name,
      text: `${repo.description}${repo.license ? ` Licensed ${repo.license}.` : ''}`,
      to: repo.url,
    })),
  },
  extra: {
    eyebrow: 'Good to know',
    heading: 'What open source means here',
    intro: 'Publishing the code is not the same as publishing a service.',
    items: [
      {
        title: 'Code, not data',
        text: 'The repositories hold code and deployment templates. They contain no patient data and no CareMate production credentials. The hosted CareMate service is separate.',
      },
      {
        title: 'You run it, you secure it',
        text: 'If you deploy this stack you are responsible for its security, backups and legal compliance. The infrastructure is a development and pilot setup, not a high-availability design, and it is not a certification.',
      },
      {
        title: 'Built on Medplum',
        text: 'Medplum is a separate open source project with its own licence and terms. CareMate pins the official server image and does not change it.',
      },
    ],
  },
  connections: {
    heading: 'Where this fits',
    intro: 'The open source layer is the technical base of CareMate interoperability.',
    items: [
      {
        title: 'CareMate EHR',
        text: 'The electronic health record for clinics and hospitals.',
        to: '/ehr',
      },
      {
        title: 'CareMate LIS',
        text: 'The laboratory information system.',
        to: '/lab',
      },
      {
        title: 'FHIR and SMART on FHIR',
        text: 'The standards a patient uses to authorise a read of their chart.',
        to: '/interoperability/fhir',
      },
      {
        title: 'Interoperability',
        text: 'How the layer connects systems and apps.',
        to: '/interoperability',
      },
    ],
  },
  principles: {
    heading: 'How it is built',
    items: [
      {
        title: 'Open standards',
        text: 'HL7 FHIR R4 and SMART on FHIR, so other systems can connect without special arrangements.',
      },
      {
        title: 'Parameterised deployment',
        text: 'Names, regions, hostnames and credentials are settings, not code, so a deployment does not need a fork of the templates.',
      },
      {
        title: 'No privileged shortcut',
        text: 'CareMate EHR and LIS use the same patient-authorised connection as any external system.',
      },
      {
        title: 'Consent decides access',
        text: 'Open code does not change who can see a record. Patient consent and the organisation’s own controls still do.',
      },
    ],
  },
  faq: {
    heading: 'About CareMate open source',
    items: [
      {
        question: 'Is CareMate open source?',
        answer:
          'CareMate’s interoperability layer is. Four repositories are public on GitHub: the infrastructure that hosts the Medplum server, CareMate EHR, CareMate LIS, and a SMART on FHIR client for a patient’s own chart. Other CareMate products are not part of this release.',
      },
      {
        question: 'What is the CareMate interoperability layer built on?',
        answer:
          'Medplum, an open source FHIR platform. CareMate EHR and LIS are built on Medplum’s open source provider app, and the infrastructure repository deploys the official Medplum server image without changes.',
      },
      {
        question: 'Can I host the infrastructure myself?',
        answer:
          'Yes. The infrastructure repository uses Terraform and Docker Compose to run Medplum on one AWS Lightsail machine. You supply your own AWS account, domain and credentials. It is a development and pilot setup, so review it against your own security and backup requirements before storing real patient data.',
      },
      {
        question: 'What licence do the repositories use?',
        answer:
          'All four repositories are licensed Apache 2.0. Each one carries a LICENSE file, so check it before you use the code.',
      },
      {
        question: 'Do the repositories contain patient data?',
        answer:
          'No. They contain code and deployment templates only, with no patient data and no CareMate production credentials.',
      },
      {
        question: 'Does using this code make a deployment compliant?',
        answer:
          'No. The code is not a certification. Compliance with health-data regulation depends on how an organisation deploys, secures and operates its own system.',
      },
    ],
  },
  closing: {
    heading: 'Read it, run it, build on it',
    text: 'Start with the infrastructure repository to host your own FHIR server, then add the EHR, the LIS and the patient client.',
    secondary: { label: 'Talk to the team', to: '/contact' },
  },
};
