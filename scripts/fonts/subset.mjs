// Subsets Shippori Mincho to the Japanese characters actually used in src/,
// producing two small WOFF2 files instead of shipping 120+ unicode-range
// slices. Re-run after adding Japanese text: npm run fonts:subset
//
// Source TTFs (SIL OFL 1.1) are downloaded into .font-src/ when missing.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';
import { collectJapanese } from './glyphs.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const srcDir = path.join(root, '.font-src');
const outDir = path.join(root, 'src/assets/fonts');
const REPO = 'https://raw.githubusercontent.com/google/fonts/main/ofl/shipporimincho';
const weights = [
  { file: 'ShipporiMincho-Medium.ttf', out: 'shippori-mincho-500.woff2' },
  { file: 'ShipporiMincho-ExtraBold.ttf', out: 'shippori-mincho-800.woff2' },
];

await fs.mkdir(srcDir, { recursive: true });
await fs.mkdir(outDir, { recursive: true });

for (const name of [...weights.map((w) => w.file), 'OFL.txt']) {
  const target = path.join(srcDir, name);
  const exists = await fs.stat(target).then(() => true).catch(() => false);
  if (exists) continue;
  console.log(`download ${name}`);
  const res = await fetch(`${REPO}/${name}`);
  if (!res.ok) throw new Error(`${res.status} downloading ${name}`);
  await fs.writeFile(target, Buffer.from(await res.arrayBuffer()));
}

// Used characters plus common Japanese punctuation as a safety margin.
const text = [...new Set([...(await collectJapanese(root)), ...'、。・「」（）ー〜'])].sort().join('');

for (const w of weights) {
  const input = await fs.readFile(path.join(srcDir, w.file));
  const output = await subsetFont(input, text, { targetFormat: 'woff2' });
  await fs.writeFile(path.join(outDir, w.out), output);
  console.log(`${w.out}: ${(output.length / 1024).toFixed(1)} KB`);
}
await fs.writeFile(path.join(outDir, 'jp-glyphs.txt'), text + '\n');
await fs.copyFile(path.join(srcDir, 'OFL.txt'), path.join(outDir, 'OFL-shippori-mincho.txt'));
console.log(`${[...text].length} glyphs`);
