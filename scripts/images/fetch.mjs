// Downloads the photographs listed in picks.json from Wikimedia Commons,
// converts them to responsive WebP files in public/images/photos, and writes
// src/data/images.json with dimensions, alt text and licence credits.
//
// Usage: npm run images:fetch            (uses .image-cache when present)
//        npm run images:fetch -- --force (re-download everything)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { addPlaceholders } from './lqip.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const picks = JSON.parse(await fs.readFile(path.join(root, 'scripts/images/picks.json'), 'utf8'));
const cacheDir = path.join(root, '.image-cache');
const outDir = path.join(root, 'public/images/photos');
const dataFile = path.join(root, 'src/data/images.json');
const force = process.argv.includes('--force');

const UA = 'KuronamiGarageImageTool/1.0 (portfolio build script)';
const API = 'https://commons.wikimedia.org/w/api.php';
const WIDTHS = [640, 960, 1280, 1920];
const OG_SOURCE = 'bnr32-1';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (s = '') => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function get(url, asJson = true) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429 || res.status >= 500) {
      const wait = (Number(res.headers.get('retry-after')) || 10) + 2;
      console.warn(`  ${res.status}, retrying in ${wait}s`);
      await sleep(wait * 1000);
      continue;
    }
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return asJson ? res.json() : Buffer.from(await res.arrayBuffer());
  }
  throw new Error(`gave up on ${url}`);
}

async function fileInfo(titles) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo',
    titles: titles.map((t) => `File:${t}`).join('|'),
    iiprop: 'url|size|extmetadata', iiurlwidth: '1920',
    iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist|UsageTerms',
  });
  const json = await get(`${API}?${params}`);
  const norm = new Map((json.query.normalized ?? []).map((n) => [n.to, n.from]));
  const out = new Map();
  for (const page of json.query.pages) {
    if (page.missing || !page.imageinfo) throw new Error(`Missing on Commons: ${page.title}`);
    const key = (norm.get(page.title) ?? page.title).replace(/^File:/, '');
    out.set(key, page.imageinfo[0]);
  }
  return out;
}

await fs.mkdir(cacheDir, { recursive: true });
await fs.mkdir(outDir, { recursive: true });

const info = new Map();
for (let i = 0; i < picks.length; i += 40) {
  const batch = await fileInfo(picks.slice(i, i + 40).map((p) => p.file));
  for (const [k, v] of batch) info.set(k, v);
  await sleep(1000);
}

const images = {};
for (const pick of picks) {
  const ii = info.get(pick.file) ?? info.get(pick.file.replace(/_/g, ' '));
  if (!ii) throw new Error(`No info for ${pick.file}`);
  const md = ii.extmetadata ?? {};
  const license = strip(md.LicenseShortName?.value);
  if (!/^(cc0|public domain|cc by(-sa)? \d)/i.test(license)) throw new Error(`Unexpected licence ${license} for ${pick.file}`);

  const cached = path.join(cacheDir, `${pick.id}.jpg`);
  const have = await fs.stat(cached).then(() => true).catch(() => false);
  if (!have || force) {
    const src = ii.thumburl && ii.width > 1920 ? ii.thumburl : ii.url;
    console.log(`download ${pick.id}`);
    await fs.writeFile(cached, await get(src, false));
    await sleep(1200);
  }

  const base = sharp(cached).rotate();
  const meta = await base.metadata();
  const srcW = meta.autoOrient?.width ?? meta.width;
  const srcH = meta.autoOrient?.height ?? meta.height;
  const widths = WIDTHS.filter((w) => w <= srcW);
  if (!widths.length || widths.at(-1) < Math.min(srcW, 1920) - 160) widths.push(Math.min(srcW, 1920));
  for (const w of widths) {
    const quality = w <= 640 ? 70 : w <= 1280 ? 66 : 60;
    await sharp(cached).rotate().resize({ width: w }).webp({ quality, effort: 6, smartSubsample: true })
      .toFile(path.join(outDir, `${pick.id}-${w}.webp`));
  }
  const { dominant } = await sharp(cached).stats();
  const hex = '#' + [dominant.r, dominant.g, dominant.b].map((n) => n.toString(16).padStart(2, '0')).join('');

  images[pick.id] = {
    id: pick.id,
    alt: pick.alt,
    caption: pick.caption,
    width: srcW,
    height: srcH,
    widths,
    color: hex,
    ...(pick.focus ? { focus: pick.focus } : {}),
    credit: {
      title: pick.file.replace(/\.[a-z]+$/i, ''),
      author: strip(md.Artist?.value) || 'Unknown author',
      license,
      licenseUrl: md.LicenseUrl?.value ?? (/cc0/i.test(license) ? 'https://creativecommons.org/publicdomain/zero/1.0/' : ''),
      sourceUrl: ii.descriptionurl,
    },
  };
  console.log(`ok ${pick.id} ${srcW}x${srcH} ${license}`);
}

// Open Graph card from the cover photograph
await sharp(path.join(cacheDir, `${OG_SOURCE}.jpg`)).rotate()
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(path.join(root, 'public/og-image.jpg'));

await fs.writeFile(dataFile, JSON.stringify(images, null, 2) + '\n');
await addPlaceholders();
console.log(`wrote ${Object.keys(images).length} images`);
