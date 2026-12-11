/**
 * Loads TypeScript modules from src/ inside build scripts, so sitemap, llms.txt, and
 * the prerendered HTML read the same page catalog and SEO data the app uses.
 */
import { build } from 'esbuild';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export function siteEnv() {
  const fileEnv = loadEnv('production', root, 'VITE_');
  const merged = { ...fileEnv };
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith('VITE_') && value) merged[key] = value;
  }
  if (process.env.SITE_URL && !merged.VITE_SITE_URL) merged.VITE_SITE_URL = process.env.SITE_URL;
  return merged;
}

export async function loadTs(entry) {
  const env = siteEnv();
  const siteUrl = env.VITE_SITE_URL;
  if (!siteUrl) {
    throw new Error('VITE_SITE_URL (or SITE_URL) is required to build SEO assets.');
  }
  // Only the site URL affects generated output; other hosts just need to be valid URLs.
  const hosts = {};
  for (const key of [
    'VITE_SITE_URL',
    'VITE_COMMUNITY_PORTAL_URL',
    'VITE_PAYMENT_URL',
    'VITE_CARE_URL',
  ]) {
    hosts[key] = env[key] || siteUrl;
  }
  const define = { 'import.meta.env': JSON.stringify(hosts) };

  const result = await build({
    entryPoints: [join(root, entry)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'node18',
    alias: { '@': join(root, 'src') },
    define,
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}
