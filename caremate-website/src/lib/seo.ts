import { BRAND, CORE_FEATURES, PHIN, SITE_URL } from '@/lib/brand';
import { HOME_FAQ } from '@/lib/faq';
import type { LandingContent } from '@/lib/landing';
import { LANDINGS } from '@/lib/landings';
import { APACHE_LICENSE_URL, OPEN_SOURCE_REPOS } from '@/lib/open-source';
import { PLATFORM_LAYERS, PLATFORM_PAGES, type PlatformPage } from '@/lib/platform';

export const DEFAULT_OG_IMAGE = `${SITE_URL}/caremate-platform.jpg`;
export const DEFAULT_OG_IMAGE_ALT =
  'CareMate platform: patients, providers, laboratories, payers and developers connected through Integration, Interoperability and Intelligence layers.';
export const DEFAULT_DESCRIPTION =
  'CareMate is a Personal Health Intelligence Network connecting people, providers and health services through integration, FHIR interoperability and intelligence.';

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export type PageSeo = {
  title: string;
  description: string;
  path: string;
  /** When true, search engines should not index (auth / deep-link landings). */
  noIndex?: boolean;
  ogType?: 'website' | 'article';
  image?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
};

function titleWithBrand(pageTitle: string): string {
  if (pageTitle.includes(BRAND.name)) {
    return pageTitle;
  }
  return `${pageTitle} — ${BRAND.name}`;
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized === '/' ? '/' : normalized.replace(/\/$/, '') || '/'}`;
}

export function organizationJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: BRAND.name,
    alternateName: [PHIN.acronym, PHIN.name],
    url: SITE_URL,
    logo: `${SITE_URL}/caremate-icon.png`,
    email: 'hello@getcaremate.com',
    description: DEFAULT_DESCRIPTION,
    slogan: 'The Connected Healthcare Infrastructure',
    areaServed: 'Africa',
    parentOrganization: { '@type': 'Organization', name: 'SoftLyft' },
    knowsAbout: [
      'Healthcare interoperability',
      'Electronic health records',
      'Laboratory information systems',
      'FHIR',
      'SMART on FHIR',
      'Personal health records',
      'Digital health',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'hello@getcaremate.com',
    },
    sameAs: [
      'https://apps.apple.com/app/caremate',
      'https://play.google.com/store/apps/details?id=com.softlyft.caremate',
    ],
  };
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: BRAND.name,
    alternateName: PHIN.name,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    inLanguage: 'en',
    publisher: { '@id': ORGANIZATION_ID },
  };
}

export function softwareApplicationJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    name: 'CareMate patient app',
    applicationCategory: 'HealthApplication',
    operatingSystem: 'iOS, Android',
    description:
      'Offline-first personal health app with an emergency profile, nearby care, Learn health articles, messages, family profiles and personal health trackers.',
    url: absoluteUrl('/integration/patient-app'),
    publisher: { '@id': ORGANIZATION_ID },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
}

export function faqJsonLd(
  items: readonly { question: string; answer: string }[] = HOME_FAQ,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

function breadcrumbJsonLd(page: PlatformPage): Record<string, unknown> {
  const trail: { name: string; path: string }[] = [{ name: 'Home', path: '/' }];
  const layer = PLATFORM_LAYERS.find((item) => item.id === page.layer);
  if (layer && layer.path !== page.path) {
    trail.push({ name: layer.name, path: layer.path });
  } else if (page.path !== '/platform' && !layer) {
    trail.push({ name: 'Platform', path: '/platform' });
  }
  trail.push({ name: page.name, path: page.path });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function webPageJsonLd(page: PlatformPage) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.seoTitle,
    description: page.seoDescription,
    url: absoluteUrl(page.path),
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
  };
}

/** Static marketing routes (article/category SEO is built in-page). */
export const STATIC_PAGE_SEO: Record<string, Omit<PageSeo, 'path'>> = {
  '/': {
    title: `${BRAND.name} | Connected Healthcare Infrastructure for Africa`,
    description: DEFAULT_DESCRIPTION,
    jsonLd: [organizationJsonLd(), websiteJsonLd(), softwareApplicationJsonLd(), faqJsonLd()],
  },
  '/pricing': {
    title: titleWithBrand('Pricing'),
    description:
      'CareMate Free, Premium, and Family plans. Compare features for emergency profile, Learn, trackers, and household care.',
  },
  '/providers/pricing': {
    title: titleWithBrand('Care Portal plans'),
    description:
      'Private Care Team for healthcare providers — Free, Basic, Pro, and Enterprise. Org Messages stay free; Paystack NGN checkout.',
  },
  '/payers/pricing': {
    title: titleWithBrand('Payer Support Team plans'),
    description:
      'Support Team for health insurers and payers — Free, Basic, Pro, and Enterprise. Secure messaging and coordination; Pro adds group chat. Paystack NGN.',
  },
  '/providers': {
    title: titleWithBrand('Care Portal for clinics, hospitals and laboratories'),
    description:
      'Connect with CareMate patients, share secure documents, message, and manage appointment requests in Care Portal, alongside the CareMate EHR and laboratory information system.',
  },
  '/ccn': {
    title: titleWithBrand('CareMate Community Network'),
    description:
      'Join campus, city, and community chapters. Grow CareMate with champions, health contributors, builders, and partners.',
  },
  '/docs': {
    title: titleWithBrand('Guides & documentation'),
    description:
      'Patient, community, and provider guides for CareMate — how to use the app, join CCN, and work with Care Portal.',
  },
  '/docs/patient': {
    title: titleWithBrand('Patient guide'),
    description:
      'How to use CareMate: emergency profile, Learn, nearby care, messages, family, and personal health trackers.',
  },
  '/docs/community': {
    title: titleWithBrand('Community guide'),
    description:
      'How the CareMate Community Network works — chapters, roles, and how to join and contribute.',
  },
  '/docs/providers': {
    title: titleWithBrand('Provider guide'),
    description:
      'How healthcare organizations claim orgs, connect with patients, and use Care Portal features.',
  },
  '/articles': {
    title: titleWithBrand('Learn health articles'),
    description:
      'Trusted health education on prevention, conditions, symptoms, family health, emergency care, medicines, and more.',
  },
  '/security': {
    title: titleWithBrand('Security'),
    description:
      'How CareMate protects health data: encryption, access controls, sync, and our approach to privacy and trust.',
  },
  '/privacy': {
    title: titleWithBrand('Privacy policy'),
    description: 'CareMate privacy policy — what we collect, how we use data, and your choices.',
  },
  '/terms': {
    title: titleWithBrand('Terms of use'),
    description: 'CareMate terms of use for the app, website, and related services.',
  },
  '/refunds': {
    title: titleWithBrand('Refunds'),
    description: 'CareMate refund and cancellation policy for Premium and Family subscriptions.',
  },
  '/delete-account': {
    title: titleWithBrand('Delete your account'),
    description:
      'How to delete your CareMate account in the app or by email. SoftLyft removes personal cloud data after a verified request.',
  },
};

for (const page of PLATFORM_PAGES) {
  STATIC_PAGE_SEO[page.path] = {
    title: titleWithBrand(page.seoTitle),
    description: page.seoDescription,
    jsonLd: [webPageJsonLd(page), breadcrumbJsonLd(page)],
  };
}

/** Topics each landing page is about, as named entities for search and answer engines. */
const FHIR_ENTITY = { '@type': 'Thing', name: 'HL7 FHIR', sameAs: 'https://hl7.org/fhir/' };
const SMART_ENTITY = {
  '@type': 'Thing',
  name: 'SMART on FHIR',
  sameAs: 'https://docs.smarthealthit.org/',
};
const LANDING_ABOUT: Record<string, Record<string, unknown>[]> = {
  '/ehr': [
    {
      '@type': 'Thing',
      name: 'Electronic health record',
      sameAs: 'https://en.wikipedia.org/wiki/Electronic_health_record',
    },
    FHIR_ENTITY,
  ],
  '/lab': [
    {
      '@type': 'Thing',
      name: 'Laboratory information system',
      sameAs: 'https://en.wikipedia.org/wiki/Laboratory_information_management_system',
    },
    FHIR_ENTITY,
  ],
  '/interoperability': [
    {
      '@type': 'Thing',
      name: 'Health information interoperability',
      sameAs: 'https://en.wikipedia.org/wiki/Health_information_exchange',
    },
    FHIR_ENTITY,
    SMART_ENTITY,
  ],
  '/integration': [FHIR_ENTITY],
  '/open-source': [
    { '@type': 'Thing', name: 'Medplum', sameAs: 'https://www.medplum.com/' },
    FHIR_ENTITY,
    SMART_ENTITY,
  ],
  '/integration/patient-app': [
    {
      '@type': 'Thing',
      name: 'Personal health record',
      sameAs: 'https://en.wikipedia.org/wiki/Personal_health_record',
    },
  ],
};

/** Software the landing page describes. No ratings, prices or counts are claimed. */
function applicationJsonLd(landing: LandingContent): Record<string, unknown> | null {
  if (landing.path === '/integration/patient-app') {
    return {
      ...softwareApplicationJsonLd(),
      featureList: CORE_FEATURES.map((feature) => feature.title),
    };
  }
  if (landing.path === '/open-source') {
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'CareMate open source repositories',
      itemListElement: OPEN_SOURCE_REPOS.map((repo, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'SoftwareSourceCode',
          name: repo.name,
          description: repo.description,
          codeRepository: repo.url,
          programmingLanguage: repo.language,
          ...(repo.license ? { license: APACHE_LICENSE_URL } : {}),
          author: { '@id': ORGANIZATION_ID },
        },
      })),
    };
  }
  if (landing.path === '/ehr' || landing.path === '/lab') {
    return {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: landing.name,
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Web',
      description: landing.summary,
      url: absoluteUrl(landing.path),
      featureList: landing.workflows.items.map((item) => item.title),
      publisher: { '@id': ORGANIZATION_ID },
    };
  }
  return null;
}

for (const landing of Object.values(LANDINGS)) {
  const base = STATIC_PAGE_SEO[landing.path];
  const [webPage, ...rest] = base.jsonLd as Record<string, unknown>[];
  const about = LANDING_ABOUT[landing.path];
  const application = applicationJsonLd(landing);
  STATIC_PAGE_SEO[landing.path] = {
    ...base,
    ...(landing.image ? { image: `${SITE_URL}${landing.image.jpg}` } : {}),
    jsonLd: [
      about ? { ...webPage, about: [{ '@id': ORGANIZATION_ID }, ...about] } : webPage,
      ...rest,
      ...(application ? [application] : []),
      faqJsonLd(landing.faq.items),
    ],
  };
}

export function seoForPath(pathname: string): PageSeo {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const staticPage = STATIC_PAGE_SEO[path];
  if (staticPage) {
    return { ...staticPage, path };
  }

  if (
    path.startsWith('/auth/') ||
    path.startsWith('/billing/') ||
    path.startsWith('/emergency/share/')
  ) {
    return {
      path,
      title: titleWithBrand('Open in CareMate'),
      description: 'Continue in the CareMate mobile app.',
      noIndex: true,
    };
  }

  return {
    path: path || '/',
    title: titleWithBrand(PHIN.label),
    description: DEFAULT_DESCRIPTION,
  };
}

export function articleSeo(input: {
  title: string;
  summary: string;
  path: string;
  categoryName: string;
}): PageSeo {
  return {
    path: input.path,
    title: titleWithBrand(input.title),
    description: input.summary,
    ogType: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: input.title,
      description: input.summary,
      articleSection: input.categoryName,
      author: {
        '@type': 'Organization',
        name: BRAND.name,
      },
      publisher: {
        '@type': 'Organization',
        name: BRAND.name,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/caremate-icon.png`,
        },
      },
      mainEntityOfPage: absoluteUrl(input.path),
    },
  };
}

export function categorySeo(input: {
  name: string;
  shortLabel: string;
  path: string;
}): PageSeo {
  return {
    path: input.path,
    title: titleWithBrand(`${input.name} articles`),
    description: `CareMate Learn articles about ${input.name.toLowerCase()} — practical health education for patients and families.`,
  };
}
