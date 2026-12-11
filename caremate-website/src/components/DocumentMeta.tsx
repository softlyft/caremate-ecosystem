import { useEffect } from 'react';

import { absoluteUrl, DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_ALT, type PageSeo } from '@/lib/seo';

const MANAGED_JSON_LD = 'data-caremate-seo';

function upsertNamedMeta(name: string, content: string) {
  let el = document.head.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.content = content;
}

function upsertPropertyMeta(property: string, content: string) {
  let el = document.head.querySelector(
    `meta[property="${property}"]`,
  ) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.content = content;
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

function upsertJsonLd(payload: Record<string, unknown> | Record<string, unknown>[]) {
  // Prerendered pages ship several JSON-LD scripts; replace them all with the current route's data.
  const existing = Array.from(
    document.head.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]'),
  );
  const [first, ...rest] = existing;
  rest.forEach((node) => node.remove());

  const el = first ?? document.createElement('script');
  el.type = 'application/ld+json';
  if (!first) document.head.appendChild(el);
  el.setAttribute(MANAGED_JSON_LD, 'true');
  el.textContent = JSON.stringify(payload);
}

function clearJsonLd() {
  // Also removes the site-level JSON-LD shipped in the static HTML, so the homepage FAQ data
  // never appears on pages that do not show those questions.
  document.head
    .querySelectorAll('script[type="application/ld+json"]')
    .forEach((node) => node.remove());
}

/** Updates document title + meta/OG/Twitter/canonical/JSON-LD for the active route. */
export function DocumentMeta({ seo }: { seo: PageSeo }) {
  const jsonLdKey = seo.jsonLd ? JSON.stringify(seo.jsonLd) : '';

  useEffect(() => {
    const url = absoluteUrl(seo.path);
    const image = seo.image ?? DEFAULT_OG_IMAGE;
    const ogType = seo.ogType ?? 'website';

    document.title = seo.title;

    upsertNamedMeta('description', seo.description);
    upsertNamedMeta('robots', seo.noIndex ? 'noindex, nofollow' : 'index, follow');

    upsertCanonical(url);

    upsertPropertyMeta('og:type', ogType);
    upsertPropertyMeta('og:site_name', 'CareMate');
    upsertPropertyMeta('og:title', seo.title);
    upsertPropertyMeta('og:description', seo.description);
    upsertPropertyMeta('og:url', url);
    upsertPropertyMeta('og:image', image);
    upsertPropertyMeta('og:image:alt', DEFAULT_OG_IMAGE_ALT);
    upsertPropertyMeta('og:locale', 'en');

    upsertNamedMeta('twitter:card', 'summary_large_image');
    upsertNamedMeta('twitter:title', seo.title);
    upsertNamedMeta('twitter:description', seo.description);
    upsertNamedMeta('twitter:image', image);
    upsertNamedMeta('twitter:image:alt', DEFAULT_OG_IMAGE_ALT);

    if (seo.jsonLd) {
      upsertJsonLd(seo.jsonLd);
    } else {
      clearJsonLd();
    }
  }, [
    seo.title,
    seo.description,
    seo.path,
    seo.noIndex,
    seo.ogType,
    seo.image,
    seo.jsonLd,
    jsonLdKey,
  ]);

  return null;
}
