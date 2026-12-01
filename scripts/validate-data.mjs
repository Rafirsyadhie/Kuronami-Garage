// Referential-integrity checks for the static datasets. Fails the build when
// a vehicle, article or collection points at something that does not exist.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectJapanese } from './fonts/glyphs.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, 'src/data', f), 'utf8'));

const vehicles = read('vehicles.json');
const collections = read('collections.json');
const brands = read('brands.json');
const articles = read('articles.json');
const images = read('images.json');
const site = read('site.json');
const chassis = read('chassis.json');

const errors = [];
const fail = (msg) => errors.push(msg);
const imageExists = (id, where) => {
  if (!images[id]) return fail(`${where}: unknown image "${id}"`);
  for (const w of images[id].widths) {
    const file = path.join(root, 'public/images/photos', `${id}-${w}.webp`);
    if (!fs.existsSync(file)) fail(`${where}: missing file ${path.relative(root, file)}`);
  }
};

const brandIds = new Set(brands.map((b) => b.id));
const collectionIds = new Set(collections.map((c) => c.id));
const slugs = new Set();
const ids = new Set();
const archiveNos = new Set();
const usedImages = new Map();

for (const v of vehicles) {
  const where = `vehicle ${v.slug}`;
  if (slugs.has(v.slug)) fail(`${where}: duplicate slug`);
  if (ids.has(v.id)) fail(`${where}: duplicate id ${v.id}`);
  if (archiveNos.has(v.archiveNo)) fail(`${where}: duplicate archive number ${v.archiveNo}`);
  slugs.add(v.slug);
  ids.add(v.id);
  archiveNos.add(v.archiveNo);
  if (!/^[a-z0-9-]+$/.test(v.slug)) fail(`${where}: slug must be lowercase kebab-case`);
  if (!brandIds.has(v.brand)) fail(`${where}: unknown brand ${v.brand}`);
  if (!v.collections.length) fail(`${where}: belongs to no collection`);
  for (const c of v.collections) if (!collectionIds.has(c)) fail(`${where}: unknown collection ${c}`);
  for (const key of ['year', 'chassisCode', 'description']) if (!v[key]) fail(`${where}: missing ${key}`);
  if (!(v.power?.ps > 0) || !(v.torque?.nm > 0) || !(v.engine?.displacementCc > 0)) fail(`${where}: invalid power/torque/displacement`);
  if (!['RWD', 'FWD', 'AWD'].includes(v.drivetrain)) fail(`${where}: invalid drivetrain ${v.drivetrain}`);
  if (!['Manual', 'Automatic', 'Dual-clutch', 'Automated manual'].includes(v.transmission?.type)) fail(`${where}: invalid transmission`);
  for (const id of [v.image, ...v.gallery]) {
    imageExists(id, where);
    if (usedImages.has(id)) fail(`${where}: image ${id} already used by ${usedImages.get(id)}`);
    usedImages.set(id, v.slug);
  }
}

if (vehicles.filter((v) => v.feature === 'cover').length !== 1) fail('exactly one vehicle must have feature "cover"');
if (vehicles.filter((v) => v.feature === 'month').length !== 1) fail('exactly one vehicle must have feature "month"');

for (const c of collections) {
  imageExists(c.image, `collection ${c.id}`);
  if (!vehicles.some((v) => v.collections.includes(c.id))) fail(`collection ${c.id}: has no vehicles`);
}

const articleSlugs = new Set();
for (const a of articles) {
  const where = `article ${a.slug}`;
  if (articleSlugs.has(a.slug)) fail(`${where}: duplicate slug`);
  articleSlugs.add(a.slug);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date)) fail(`${where}: date must be YYYY-MM-DD`);
  imageExists(a.cover, where);
  for (const s of a.relatedVehicles) if (!slugs.has(s)) fail(`${where}: unknown related vehicle ${s}`);
  for (const b of a.blocks) if (b.type === 'figure') imageExists(b.image, `${where} figure`);
  for (const b of a.blocks) if (b.type === 'chart' && !['280ps'].includes(b.chart)) fail(`${where}: unknown chart "${b.chart}"`);
}
if (!articleSlugs.has(site.cover.article)) fail(`site.cover.article: unknown article ${site.cover.article}`);

for (const [id, img] of Object.entries(images)) {
  if (!img.alt || img.alt.length < 10) fail(`image ${id}: alt text missing or too short`);
  if (!img.credit?.author || !img.credit?.license || !img.credit?.sourceUrl) fail(`image ${id}: incomplete credit`);
}

// Every Japanese character in src/ must exist in the subset font.
const covered = new Set(fs.readFileSync(path.join(root, 'src/assets/fonts/jp-glyphs.txt'), 'utf8').trim());
const missing = [...(await collectJapanese(root))].filter((ch) => !covered.has(ch));
if (missing.length) fail(`Japanese characters missing from the subset font: ${missing.join('')} (run npm run fonts:subset)`);

// Chassis-code decoder: one entry per vehicle, and its parts must spell the code.
const kinds = new Set(['engine', 'drive', 'body', 'model', 'generation', 'variant']);
for (const v of vehicles) {
  const entry = chassis[v.chassisCode];
  if (!entry) {
    fail(`chassis.json: no entry for ${v.chassisCode} (${v.slug})`);
    continue;
  }
  const joined = entry.segments.map((s) => s.text).join('');
  if (joined !== v.chassisCode) fail(`chassis.json: ${v.chassisCode} segments spell "${joined}"`);
  for (const s of entry.segments) if (!kinds.has(s.kind)) fail(`chassis.json: ${v.chassisCode} has unknown kind "${s.kind}"`);
}
for (const code of Object.keys(chassis)) {
  if (!vehicles.some((v) => v.chassisCode === code)) fail(`chassis.json: ${code} matches no vehicle`);
}

if (errors.length) {
  console.error(`Data validation failed with ${errors.length} problem(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(
  `Data OK: ${vehicles.length} vehicles, ${brands.length} brands, ${collections.length} collections, ${articles.length} articles, ${Object.keys(images).length} images.`,
);
