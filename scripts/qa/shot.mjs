// Visual QA helper (development only): captures a page as viewport-height
// slices so long pages stay legible. Requires playwright-core and a
// Chromium-based browser; paths are configured through environment variables.
//
//   QA_BROWSER="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" \
//   PW_PATH="D:/eos-tmp/pw/node_modules/" node scripts/qa/shot.mjs <url> <outPrefix> <width> <height> [maxSlices] [motion]
import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';

const require = createRequire(process.env.PW_PATH ?? import.meta.url);
const { chromium } = require('playwright-core');

const [, , url, outPrefix, w = '1440', h = '900', maxSlices = '12', motion = 'reduce'] = process.argv;
const width = Number(w);
const height = Number(h);

const browser = await chromium.launch({ executablePath: process.env.QA_BROWSER });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: motion === 'motion' ? 'no-preference' : 'reduce' });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));

await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
// Force lazy images to load by scrolling through the page once.
const total = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < total; y += height) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  await page.waitForTimeout(120);
}
await page.waitForLoadState('networkidle');
await page.waitForTimeout(motion === 'motion' ? 1600 : 200);

await fs.mkdir(path.dirname(outPrefix), { recursive: true });
const slices = Math.min(Number(maxSlices), Math.ceil(total / height));
for (let i = 0; i < slices; i++) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), i * height);
  await page.waitForTimeout(motion === 'motion' ? 900 : 150);
  await page.screenshot({ path: `${outPrefix}-${String(i).padStart(2, '0')}.png` });
}
const broken = await page.evaluate(() => [...document.images].filter((img) => img.complete && !img.naturalWidth).map((img) => img.src));
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
console.log(JSON.stringify({ url, width, total, slices, overflowX: overflow, brokenImages: broken, errors }));
await browser.close();
