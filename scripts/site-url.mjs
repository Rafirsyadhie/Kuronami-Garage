// The absolute origin used for canonical URLs, Open Graph, JSON-LD and the
// sitemap. Shared by vite.config.ts and scripts/prerender.mjs so both agree.
//
// Order: SITE_URL or VITE_SITE_URL if set, then the production domain Vercel
// exposes during its builds, then the placeholder in src/data/site.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function resolveSiteUrl(env = process.env) {
  const explicit = env.SITE_URL || env.VITE_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  const site = JSON.parse(fs.readFileSync(path.join(root, 'src/data/site.json'), 'utf8'));
  return site.url.replace(/\/$/, '');
}
