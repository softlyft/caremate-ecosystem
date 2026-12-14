#!/usr/bin/env node
/**
 * Runs after `vite build`. The app is a single-page app, so crawlers that do not run
 * JavaScript (most AI crawlers, link previews) would only see an empty shell. This step
 * writes static HTML per marketing route with the right title, description, canonical,
 * Open Graph tags, JSON-LD, and a <noscript> copy of the page content. Browsers still
 * boot the React app exactly as before.
 *
 * dist/index.html is also the SPA fallback for routes that are not prerendered
 * (for example articles), so it carries site-level metadata and no canonical URL.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadTs } from './lib/load-ts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const templatePath = join(dist, 'index.html');

if (!existsSync(templatePath)) {
  console.error('dist/index.html not found. Run `vite build` first.');
  process.exit(1);
}

const seoModule = await loadTs('src/lib/seo.ts');
const platform = await loadTs('src/lib/platform.ts');
const { HOME_FAQ } = await loadTs('src/lib/faq.ts');
const { LANDINGS } = await loadTs('src/lib/landings.ts');
const landingByPath = new Map(Object.values(LANDINGS).map((l) => [l.path, l]));
const {
  STATIC_PAGE_SEO,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  absoluteUrl,
} = seoModule;
const { PLATFORM_PAGES, PLATFORM_LAYERS } = platform;

const pagesByPath = new Map(PLATFORM_PAGES.map((page) => [page.path, page]));
const template = readFileSync(templatePath, 'utf8');

const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const jsonScript = (payload) =>
  `<script type="application/ld+json">${JSON.stringify(payload).replace(/</g, '\\u003c')}</script>`;

function stripManagedHead(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(
      /<meta\s+(?:name|property)="(?:description|robots|og:[^"]+|twitter:[^"]+)"[\s\S]*?\/>\s*/gi,
      '',
    )
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/gi, '');
}

function headBlock({ title, description, path, noIndex = false, jsonLd, image, imageAlt }) {
  const ogImage = image ?? DEFAULT_OG_IMAGE;
  const ogImageAlt = imageAlt ?? DEFAULT_OG_IMAGE_ALT;
  const lines = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="${noIndex ? 'noindex, nofollow' : 'index, follow'}" />`,
  ];
  if (path) {
    const url = absoluteUrl(path);
    lines.push(`<link rel="canonical" href="${esc(url)}" />`, `<meta property="og:url" content="${esc(url)}" />`);
  }
  lines.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="CareMate" />`,
    `<meta property="og:locale" content="en" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(ogImage)}" />`,
    `<meta property="og:image:alt" content="${esc(ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${esc(ogImageAlt)}" />`,
  );
  if (jsonLd) {
    for (const item of Array.isArray(jsonLd) ? jsonLd : [jsonLd]) lines.push(jsonScript(item));
  }
  return lines.map((line) => `    ${line}`).join('\n');
}

const link = (to, label) => `<a href="${esc(to)}">${esc(label)}</a>`;

const siteNav = `<nav aria-label="CareMate pages"><ul>${[
  ['/', 'CareMate home'],
  ...PLATFORM_PAGES.map((page) => [page.path, page.name]),
  ['/pricing', 'App pricing'],
  ['/providers', 'For providers'],
  ['/providers/pricing', 'Provider plans'],
  ['/payers/pricing', 'Payer plans'],
  ['/docs', 'Guides and documentation'],
  ['/articles', 'Health articles'],
  ['/ccn', 'CareMate Community Network'],
  ['/security', 'Security'],
  ['/privacy', 'Privacy'],
]
  .map(([to, label]) => `<li>${link(to, label)}</li>`)
  .join('')}</ul></nav>`;

function siteSummary() {
  const layers = PLATFORM_LAYERS.map(
    (layer) =>
      `<li>${link(layer.path, layer.name)}: ${esc(layer.summary)} ${esc(layer.detail)}</li>`,
  ).join('');
  const products = PLATFORM_PAGES.filter((page) => page.status)
    .map(
      (page) =>
        `<li>${link(page.path, page.name)} (${esc(page.status)}): ${esc(page.seoDescription)}</li>`,
    )
    .join('');
  const faq = HOME_FAQ.map(
    (item) => `<h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p>`,
  ).join('');
  return `<main>
<h1>CareMate: The Connected Healthcare Infrastructure for Africa</h1>
<p>${esc(DEFAULT_DESCRIPTION)}</p>
<h2>Platform layers</h2><ul>${layers}</ul>
<h2>Products and status</h2><ul>${products}</ul>
<h2>Questions about CareMate</h2>${faq}
${siteNav}
</main>`;
}

function platformPageBody(page) {
  const paragraphs = [page.summary, ...page.paragraphs].map((text) => `<p>${esc(text)}</p>`).join('');
  const status = page.status ? `<p>Status: ${esc(page.status)}.</p>` : '';
  const links = page.links
    .filter((item) => item.to.startsWith('/'))
    .map((item) => `<li>${link(item.to, item.label)}</li>`)
    .join('');
  return `<main>
<p>${esc(page.eyebrow)}</p>
<h1>${esc(page.headline)}</h1>
${status}${paragraphs}
${links ? `<h2>Related pages</h2><ul>${links}</ul>` : ''}
${siteNav}
</main>`;
}

function landingBody(page, landing) {
  const list = (items, render) => items.map((item) => `<li>${render(item)}</li>`).join('');
  const strong = (item) =>
    `${item.to ? link(item.to, item.title) : `<strong>${esc(item.title)}</strong>`}${item.status ? ` (${esc(item.status)})` : ''}: ${esc(item.text)}`;
  return `<main>
<p>${esc(landing.eyebrow)}${landing.status ? ` (${esc(landing.status)})` : ''}</p>
<h1>${esc(landing.headline)}</h1>
<p>${esc(landing.summary)}</p>
<ul>${list(landing.highlights, strong)}</ul>
<p>${link(landing.primaryCta.to, landing.primaryCta.label)} · ${link(landing.secondaryCta.to, landing.secondaryCta.label)}</p>
<h2>${esc(landing.workflows.heading)}</h2>
<p>${esc(landing.workflows.intro)}</p>
<ul>${list(landing.workflows.items, strong)}</ul>
${landing.extra ? `<h2>${esc(landing.extra.heading)}</h2>\n<p>${esc(landing.extra.intro)}</p>\n<ul>${list(landing.extra.items, strong)}</ul>` : ''}
<h2>${esc(landing.connections.heading)}</h2>
<p>${esc(landing.connections.intro)}</p>
<ul>${list(landing.connections.items, (item) => `${link(item.to, item.title)}: ${esc(item.text)}`)}</ul>
<h2>${esc(landing.principles.heading)}</h2>
<ul>${list(landing.principles.items, strong)}</ul>
<h2>${esc(landing.faq.heading)}</h2>
${landing.faq.items.map((item) => `<h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p>`).join('')}
${siteNav}
</main>`;
}

function genericBody(seo) {
  return `<main>
<h1>${esc(seo.title)}</h1>
<p>${esc(seo.description)}</p>
${siteNav}
</main>`;
}

function render({ seo, path, body }) {
  let html = stripManagedHead(template);
  html = html.replace(
    '</head>',
    `${headBlock({ ...seo, path, imageAlt: landingByPath.get(path)?.image?.alt })}\n  </head>`,
  );
  html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    <noscript>\n${body}\n    </noscript>`);
  return html;
}

// 1. Site-level fallback + homepage shell (no canonical; the app sets it at runtime).
const home = STATIC_PAGE_SEO['/'];
writeFileSync(
  templatePath,
  render({ seo: home, path: null, body: siteSummary() }),
  'utf8',
);

// 2. One static page per marketing route.
let written = 1;
for (const [path, seo] of Object.entries(STATIC_PAGE_SEO)) {
  if (path === '/' || path === '/delete-account') continue; // delete-account ships its own HTML
  const page = pagesByPath.get(path);
  const landing = landingByPath.get(path);
  const body = landing ? landingBody(page, landing) : page ? platformPageBody(page) : genericBody(seo);
  const outDir = join(dist, path.replace(/^\//, ''));
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), render({ seo, path, body }), 'utf8');
  written += 1;
}

// 3. Renamed routes: a static redirect page so old links and crawlers reach the new URL.
const RENAMED = [{ from: '/integration/provider-portal', to: '/integration/care-portal' }];
for (const { from, to } of RENAMED) {
  const target = absoluteUrl(to);
  const dir = join(dist, from.replace(/^\//, ''));
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, 'index.html'),
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Care Portal — CareMate</title>
    <meta name="robots" content="noindex, follow" />
    <link rel="canonical" href="${esc(target)}" />
    <meta http-equiv="refresh" content="0; url=${esc(to)}" />
    <script>location.replace(${JSON.stringify(to)});</script>
  </head>
  <body>
    <p>This page has moved to <a href="${esc(to)}">Care Portal</a>.</p>
  </body>
</html>
`,
    'utf8',
  );
  written += 1;
}

console.log(`Prerendered ${written} routes into ${dist}`);
