// Pre-renders every route to static HTML after `vite build` and the SSR build
// (see the "build" script). For each path it writes <path>.html with the page
// markup, its own title, description, canonical, Open Graph and JSON-LD, and
// the router state for hydration. Also writes 1200x630 Open Graph cards,
// sitemap.xml, robots.txt and spa.html (the shell for paths not pre-rendered).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { resolveSiteUrl } from './site-url.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');
const siteUrl = resolveSiteUrl();

const { render, prerenderPaths, ogImages } = await import(pathToFileURL(ssrEntry).href);
const images = JSON.parse(fs.readFileSync(path.join(root, 'src/data/images.json'), 'utf8'));

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>')) throw new Error('dist/index.html has no empty #root to fill');
fs.writeFileSync(path.join(dist, 'spa.html'), template);

// Default head tags in index.html are replaced by each page's own.
const shell = template
  .replace(/<title>[\s\S]*?<\/title>\s*/, '')
  .replace(/<meta\s+name="description"[\s\S]*?\/>\s*/, '')
  .replace(/<meta\s+property="og:(?!site_name)[^"]+"[\s\S]*?\/>\s*/g, '')
  .replace(/<meta\s+name="twitter:card"[^>]*\/>\s*/, '');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// JSON inside <script>: keep "</script>" and friends from closing the tag early.
const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);
const BS = String.fromCharCode(92);
const scriptJson = (value) =>
  JSON.stringify(value).replaceAll('<', BS + 'u003c').replaceAll(LS, BS + 'u2028').replaceAll(PS, BS + 'u2029');

function headTags(h) {
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" />`,
    `<link rel="canonical" href="${esc(h.url)}" />`,
    `<meta property="og:title" content="${esc(h.title)}" />`,
    `<meta property="og:description" content="${esc(h.description)}" />`,
    `<meta property="og:type" content="${esc(h.type)}" />`,
    `<meta property="og:url" content="${esc(h.url)}" />`,
    `<meta property="og:image" content="${esc(h.image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="en_GB" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    h.jsonLd ? `<script id="ld-json" type="application/ld+json">${scriptJson(h.jsonLd)}</script>` : '',
  ]
    .filter(Boolean)
    .map((l) => `    ${l}`)
    .join('\n');
}

let written = 0;
for (const route of prerenderPaths) {
  const { html, head, hydrationData } = await render(route);
  if (!head) throw new Error(`${route} did not register its page metadata`);
  const page = shell
    .replace('</head>', `${headTags(head)}\n  </head>`)
    .replace(
      '<div id="root"></div>',
      `<div id="root">${html}</div>\n    <script>window.__staticRouterHydrationData = ${scriptJson(hydrationData)};</script>`,
    );
  const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`;
  fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true });
  fs.writeFileSync(path.join(dist, file), page);
  written++;
}

// Open Graph cards: 1200x630 JPEGs cropped around each photo's focus point.
fs.mkdirSync(path.join(dist, 'og'), { recursive: true });
for (const id of ogImages) {
  const img = images[id];
  const src = path.join(root, 'public/images/photos', `${id}-${img.widths.includes(1280) ? 1280 : img.widths.at(-1)}.webp`);
  const [fx, fy] = (img.focus ?? '50% 55%').split(' ').map((p) => parseFloat(p) / 100);
  const meta = await sharp(src).metadata();
  const scale = Math.max(1200 / meta.width, 630 / meta.height);
  const w = Math.round(meta.width * scale);
  const h = Math.round(meta.height * scale);
  const left = Math.min(Math.max(Math.round(w * fx - 600), 0), w - 1200);
  const top = Math.min(Math.max(Math.round(h * fy - 315), 0), h - 630);
  await sharp(src)
    .resize(w, h)
    .extract({ left, top, width: 1200, height: 630 })
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(path.join(dist, 'og', `${id}.jpg`));
}

const today = new Date().toISOString().slice(0, 10);
const urls = prerenderPaths
  .filter((p) => p !== '/compare')
  .map((p) => `  <url><loc>${esc(`${siteUrl}${p}`)}</loc><lastmod>${today}</lastmod></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);

fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`Pre-rendered ${written} pages and ${ogImages.length} Open Graph cards for ${siteUrl}`);
