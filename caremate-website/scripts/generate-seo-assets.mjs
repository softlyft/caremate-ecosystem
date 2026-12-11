#!/usr/bin/env node
/**
 * Writes public/robots.txt, public/llms.txt, and public/sitemap.xml.
 * Article URLs come from published Supabase Learn rows when configured,
 * otherwise caremate-admin-portal/data/learn.json.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const publicDir = join(root, 'public');
import { loadTs, siteEnv } from './lib/load-ts.mjs';

const siteUrlRaw = siteEnv().VITE_SITE_URL?.trim() || '';
if (!siteUrlRaw) {
  console.error('VITE_SITE_URL (or SITE_URL) is required to generate SEO assets.');
  process.exit(1);
}
const siteUrl = siteUrlRaw.replace(/\/$/, '');

const { PLATFORM_PAGES, PLATFORM_LAYERS } = await loadTs('src/lib/platform.ts');
const { HOME_FAQ } = await loadTs('src/lib/faq.ts');
const { LANDINGS } = await loadTs('src/lib/landings.ts');

const LEGACY_CATEGORY_ID_MAP = {
  heart: 'conditions',
  child: 'family',
  pregnancy: 'family',
  mental: 'mental',
  medication: 'medicines',
  nutrition: 'nutrition',
  fitness: 'nutrition',
  infectious: 'conditions',
};

const CATEGORY_IDS = new Set([
  'prevention',
  'conditions',
  'symptoms',
  'family',
  'emergency',
  'care_system',
  'medicines',
  'mental',
  'tests',
  'nutrition',
]);

function slugify(title) {
  return String(title ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function normalizeCategoryId(raw) {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return null;
  const mapped = LEGACY_CATEGORY_ID_MAP[trimmed] ?? trimmed;
  return CATEGORY_IDS.has(mapped) ? mapped : null;
}

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const utilityPaths = [
  '/pricing',
  '/providers',
  '/providers/pricing',
  '/payers/pricing',
  '/ccn',
  '/docs',
  '/docs/patient',
  '/docs/community',
  '/docs/providers',
  '/articles',
  '/security',
  '/privacy',
  '/terms',
  '/refunds',
  '/delete-account.html',
];

const platformPaths = PLATFORM_PAGES.map((page) => page.path);
const staticPaths = ['/', ...new Set([...platformPaths, ...utilityPaths])];
const legalPaths = new Set(['/privacy', '/terms', '/refunds', '/delete-account.html']);

function priorityFor(path) {
  if (path === '/') return '1.0';
  if (path === '/platform') return '0.9';
  if (PLATFORM_LAYERS.some((layer) => layer.path === path)) return '0.9';
  if (platformPaths.includes(path)) return '0.8';
  if (legalPaths.has(path)) return '0.3';
  return '0.6';
}

function learnJsonEntries() {
  return JSON.parse(readFileSync(join(root, '../caremate-admin-portal/data/learn.json'), 'utf8'));
}

async function publishedLearnEntries() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL?.trim();
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY?.trim();
  if (!supabaseUrl || !anonKey) return null;

  const query = new URLSearchParams({
    select: 'id,title,category_id',
    deleted_at: 'is.null',
    published_at: 'not.is.null',
    source_url: 'is.null',
    order: 'title.asc',
    limit: '1000',
  });
  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/articles?${query}`;
  const response = await fetch(endpoint, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
  });
  if (!response.ok) {
    console.warn(`Published articles unavailable (${response.status}); using learn.json`);
    return null;
  }
  const rows = await response.json();
  if (!Array.isArray(rows)) return null;

  const grouped = {};
  for (const row of rows) {
    if (!row || typeof row.id !== 'string' || row.id.startsWith('currents-')) continue;
    const categoryId = normalizeCategoryId(row.category_id);
    if (!categoryId || typeof row.title !== 'string') continue;
    grouped[categoryId] ??= [];
    grouped[categoryId].push({ id: row.id, title: row.title });
  }
  return grouped;
}

function articlePathsFromLearn(learn) {
  const usedSlugs = new Set();
  const articlePaths = [];
  const categoryPaths = new Set();

  for (const [rawCategoryId, items] of Object.entries(learn)) {
    if (!Array.isArray(items)) continue;
    const categoryId = normalizeCategoryId(rawCategoryId);
    if (!categoryId) continue;
    categoryPaths.add(`/articles/${categoryId}`);

    for (const item of items) {
      let slug = slugify(item.title) || slugify(item.id);
      const base = slug;
      let n = 2;
      while (usedSlugs.has(`${categoryId}/${slug}`)) {
        slug = `${base}-${n}`;
        n += 1;
      }
      usedSlugs.add(`${categoryId}/${slug}`);
      articlePaths.push(`/articles/${categoryId}/${slug}`);
    }
  }

  return { articlePaths, categoryPaths };
}

const learn = (await publishedLearnEntries()) ?? learnJsonEntries();
const { articlePaths, categoryPaths } = articlePathsFromLearn(learn);

const today = new Date().toISOString().slice(0, 10);
const urls = [
  ...staticPaths.map((path) => ({ path, priority: priorityFor(path) })),
  ...[...categoryPaths].sort().map((path) => ({ path, priority: '0.7' })),
  ...articlePaths.map((path) => ({ path, priority: '0.6' })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ({ path, priority }) => `  <url>
    <loc>${xmlEscape(`${siteUrl}${path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /

# AI and answer-engine crawlers are welcome to read public pages.
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

# App deep-link / auth landing pages — not for indexing
User-agent: *
Disallow: /auth/
Disallow: /billing/
Disallow: /emergency/share/

Sitemap: ${siteUrl}/sitemap.xml
`;

const pageLine = (page) =>
  `- [${page.name}](${siteUrl}${page.path})${page.status ? ` (${page.status})` : ''}: ${page.seoDescription}`;

const byLayer = (layerId) => PLATFORM_PAGES.filter((page) => page.layer === layerId);
const layerSection = (layer) => {
  const pages = byLayer(layer.id);
  return `### ${layer.name}

${layer.summary} ${layer.detail}

${pages.map(pageLine).join('\n')}
`;
};
const audiencePages = PLATFORM_PAGES.filter((page) => page.layer === 'audience');
const platformPage = PLATFORM_PAGES.find((page) => page.path === '/platform');

const llms = `# CareMate

> CareMate is a Personal Health Intelligence Network (PHIN) that connects people, healthcare organisations and digital health services through three platform layers: Integration, Interoperability and Intelligence. It is built by SoftLyft for Africa.

CareMate brings together a patient app for individuals and families, a Care Portal, an EHR, a laboratory information system, a developer API and standards-based exchange with FHIR R4 and SMART on FHIR. Patient identity, consent and permission decide what moves between participants. CareMate does not sell identifiable patient data.

Status language on this site is literal. Live means available now. Beta means early access for verified organisations. Tested means exercised with a compatible application or sandbox. Planned means a direction, not a released product. The Intelligence layer is planned.

## Platform

- [Platform overview](${siteUrl}/platform) (Personal Health Intelligence Network): ${platformPage?.seoDescription ?? ''}

${PLATFORM_LAYERS.map(layerSection).join('\n')}
## Audiences

- [For providers](${siteUrl}/providers): Care Portal, EHR and laboratory information system for clinics, hospitals, pharmacies and laboratories.
${audiencePages.map(pageLine).join('\n')}
- [Provider plans](${siteUrl}/providers/pricing): Care Portal plans for healthcare organisations.
- [Payer plans](${siteUrl}/payers/pricing): Support Team plans for payers and insurers.
- [App pricing](${siteUrl}/pricing): Free, Premium and Family plans for the patient app.

## Key facts by page

${Object.values(LANDINGS)
  .map((landing) => {
    const facts = landing.faq.items
      .slice(0, 2)
      .map((item) => `**${item.question}** ${item.answer}`)
      .join('\n\n');
    return `### ${landing.name} (${siteUrl}${landing.path})\n\n${landing.summary}\n\n${facts}\n`;
  })
  .join('\n')}
## Frequently asked questions

${HOME_FAQ.map((item) => `**${item.question}** ${item.answer}`).join('\n\n')}

## Resources

- [Documentation index](${siteUrl}/docs)
- [Patient guide](${siteUrl}/docs/patient)
- [Provider guide](${siteUrl}/docs/providers)
- [Community guide](${siteUrl}/docs/community)
- [CareMate Community Network](${siteUrl}/ccn)
- [Learn articles](${siteUrl}/articles): health education on prevention, conditions, symptoms, family health, emergency care, care navigation, medicines, mental health, tests and nutrition.

## Trust and legal

- [Security](${siteUrl}/security)
- [Privacy](${siteUrl}/privacy)
- [Terms](${siteUrl}/terms)
- [Refunds](${siteUrl}/refunds)
- [Delete account](${siteUrl}/delete-account.html)

## Apps

- iOS: https://apps.apple.com/app/caremate
- Android: https://play.google.com/store/apps/details?id=com.softlyft.caremate

## Contact

- Support: hello@getcaremate.com
- Website: ${siteUrl}/
`;

const deleteAccountHtml = readFileSync(join(publicDir, 'delete-account.html'), 'utf8');
mkdirSync(join(publicDir, 'delete-account'), { recursive: true });
writeFileSync(join(publicDir, 'delete-account', 'index.html'), deleteAccountHtml, 'utf8');

writeFileSync(join(publicDir, 'robots.txt'), robots, 'utf8');
writeFileSync(join(publicDir, 'llms.txt'), llms, 'utf8');
writeFileSync(join(publicDir, 'sitemap.xml'), sitemap, 'utf8');

console.log(
  `SEO assets → ${publicDir} (${urls.length} sitemap URLs, site=${siteUrl})`,
);
