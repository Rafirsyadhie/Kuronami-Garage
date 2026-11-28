// End-to-end interaction checks against a running build (development only).
//   QA_BROWSER=<chromium/edge path> PW_PATH=<dir containing playwright-core and axe-core>
//   node scripts/qa/interact.mjs [baseUrl]
import { createRequire } from 'node:module';
import fs from 'node:fs';

const require = createRequire(process.env.PW_PATH ?? import.meta.url);
const { chromium } = require('playwright-core');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const BASE = process.argv[2] ?? 'http://localhost:4173';
const results = [];
const consoleErrors = [];
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail });

const browser = await chromium.launch({ executablePath: process.env.QA_BROWSER });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await ctx.newPage();
page.on('console', (m) => m.type() === 'error' && consoleErrors.push(`${page.url()} :: ${m.text()}`));
page.on('pageerror', (e) => consoleErrors.push(`${page.url()} :: ${e.message}`));

const go = async (path) => {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  await page.waitForSelector('main h1, main h2');
};
const count = (sel) => page.locator(sel).count();
const resultsCount = async () => Number((await page.locator('#results-heading span').first().textContent()) ?? -1);

try {
/* ---------- Routes ---------- */
const routes = ['/', '/inventory', '/inventory/nissan-skyline-gt-r-bnr32', '/collections', '/brands', '/journal', '/journal/rotary-explained', '/compare', '/contact', '/credits'];
for (const r of routes) {
  const res = await page.goto(BASE + r, { waitUntil: 'networkidle' });
  const h1 = await page.locator('h1').count();
  check(`route ${r} renders one h1`, res.ok() && h1 === 1, `h1=${h1}`);
  const title = await page.title();
  check(`route ${r} has a page title`, title.includes('Kuronami Garage'), title);
}
await go('/no-such-page');
check('unknown route shows 404 page', await page.getByText('This page is not in the archive.').isVisible());
await go('/inventory/not-a-car');
check('unknown vehicle shows 404 page', await page.getByText('This page is not in the archive.').isVisible());

} catch (e) { check('Routes section completed', false, String(e.message).slice(0, 240)); }
try {
/* ---------- Internal links ---------- */
const hrefs = new Set();
for (const r of ['/', '/inventory', '/journal', '/collections', '/brands', '/credits']) {
  await go(r);
  for (const h of await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')))) hrefs.add(h.split('#')[0]);
}
let badLinks = [];
for (const h of hrefs) {
  await page.goto(BASE + h, { waitUntil: 'networkidle' });
  const is404 = await page.getByText('This page is not in the archive.').isVisible().catch(() => false);
  if (is404) badLinks.push(h);
}
check(`all ${hrefs.size} internal links resolve`, badLinks.length === 0, badLinks.join(', '));

} catch (e) { check('Internal links section completed', false, String(e.message).slice(0, 240)); }
try {
/* ---------- Inventory ---------- */
await go('/inventory');
check('inventory lists all 25 vehicles', (await resultsCount()) === 25);
await page.fill('#inventory-search', 'fd3s');
await page.waitForTimeout(150);
check('search by chassis code "fd3s" finds the RX-7', (await resultsCount()) === 1 && (await page.getByRole('link', { name: /RX-7/ }).count()) > 0);
await page.fill('#inventory-search', 'gtr');
await page.waitForTimeout(150);
check('search "gtr" ignores the hyphen and finds GT-R models', (await resultsCount()) === 4, String(await resultsCount()));
await page.fill('#inventory-search', 'makinen');
await page.waitForTimeout(150);
check('search ignores diacritics (makinen → Mäkinen)', (await resultsCount()) === 1);
await page.fill('#inventory-search', 'mazda');
await page.waitForTimeout(150);
check('search by maker "mazda"', (await resultsCount()) === 3);
await page.getByRole('button', { name: 'Clear search', exact: true }).click();
check('clear search restores all', (await resultsCount()) === 25);

await page.locator('aside').getByLabel(/^Nissan/).check();
check('brand filter Nissan → 5', (await resultsCount()) === 5);
check('filter writes to URL', page.url().includes('brand=nissan'));
await page.locator('aside').getByLabel(/^The Golden Era/).check();
check('brand + collection filter → 3 (R32, R34, S15)', (await resultsCount()) === 3, String(await resultsCount()));
await page.getByRole('button', { name: /Reset all/ }).click();
check('reset all filters', (await resultsCount()) === 25);

await page.locator('aside').getByLabel(/^1960s/).check();
check('era filter 1960s → 2', (await resultsCount()) === 2);
await page.locator('aside').getByLabel(/^1960s/).uncheck();
await page.locator('aside').getByLabel(/^Automatic/).check();
check('transmission filter Automatic → 2', (await resultsCount()) === 2);
await page.locator('aside').getByLabel(/^Automatic/).uncheck();
await page.locator('aside').getByLabel(/^FWD/).check();
check('drivetrain filter FWD → 3', (await resultsCount()) === 3);
await page.locator('aside').getByLabel(/^FWD/).uncheck();

await page.selectOption('#inventory-sort', 'power-desc');
let firstCard = await page.locator('main ul li article h3').first().textContent();
check('sort by horsepower desc puts GT-R R35 first', /GT-R Premium/.test(firstCard ?? ''), firstCard);
await page.selectOption('#inventory-sort', 'power-asc');
firstCard = await page.locator('main ul li article h3').first().textContent();
check('sort by horsepower asc puts Cappuccino first', /Cappuccino/.test(firstCard ?? ''), firstCard);
await page.selectOption('#inventory-sort', 'year-asc');
firstCard = await page.locator('main ul li article h3').first().textContent();
check('sort by oldest year puts 2000GT first', /2000GT/.test(firstCard ?? ''), firstCard);
await page.selectOption('#inventory-sort', 'name-desc');
firstCard = await page.locator('main ul li article h3').first().textContent();
check('sort Z–A puts Toyota first', /Supra|GR Yaris|Trueno|2000GT/.test(firstCard ?? ''), firstCard);

await page.getByRole('button', { name: 'List view' }).click();
check('list view renders rows', page.url().includes('view=list') && (await page.getByRole('button', { name: 'List view' }).getAttribute('aria-pressed')) === 'true');
await page.getByRole('button', { name: 'Grid view' }).click();
check('grid view restores', !page.url().includes('view=list'));

await go('/inventory?brand=suzuki&drive=AWD');
check('impossible combination shows empty state', await page.getByText('No vehicles match this selection.').isVisible());
await page.getByRole('button', { name: 'Reset filters' }).click();
await page.waitForURL((u) => !u.search.includes('brand'));
await page.waitForTimeout(150);
check('empty state reset returns all vehicles', (await resultsCount()) === 25);

} catch (e) { check('Inventory section completed', false, String(e.message).slice(0, 240)); }
try {
/* ---------- Brand + collection navigation ---------- */
await go('/');
await page.locator('#brands-title').scrollIntoViewIfNeeded();
await page.getByRole('link', { name: /スバル\s*Subaru/i }).click();
await page.waitForURL(/brand=subaru/);
check('home brand directory → filtered inventory', (await resultsCount()) === 3);
await go('/');
await page.getByRole('link', { name: /The Golden Era/ }).first().click();
await page.waitForURL(/collection=golden-era/);
check('home collection index → filtered inventory', (await resultsCount()) === 13);

} catch (e) { check('Brand + collection navigation section completed', false, String(e.message).slice(0, 240)); }
try {
/* ---------- Comparison ---------- */
await page.evaluate(() => localStorage.clear());
await go('/inventory');
const toggles = page.locator('main ul li article').getByRole('button', { name: /^Add .* to comparison$/ });
await toggles.nth(0).click();
await toggles.nth(0).click(); // list re-indexes: first unselected is now the next card
await toggles.nth(0).click();
check('compare tray shows 3 vehicles', (await page.locator('aside[aria-label="Vehicle comparison"] li').filter({ has: page.locator('button') }).count()) === 3);
const disabledCount = await page.locator('main ul li article button[aria-pressed="false"][disabled]').count();
check('fourth vehicle cannot be added (limit 3)', disabledCount === 22, `disabled=${disabledCount}`);
check('header compare badge shows 3', (await page.getByRole('link', { name: /Compare vehicles, 3 selected/ }).count()) === 1);
await page.locator('aside[aria-label="Vehicle comparison"]').getByRole('link', { name: /Compare/ }).click();
await page.waitForURL(/\/compare$/);
await page.waitForSelector('thead th a');
const compared = await page.locator('thead th a').count();
check('comparison table shows 3 vehicles', compared === 3, `columns with vehicles: ${compared}`);
check('comparison marks the highest horsepower', (await page.getByText('Highest').count()) > 0);
await page.getByRole('button', { name: /^Remove .* from comparison$/ }).first().click();
check('remove one from comparison', (await page.locator('thead th a').count()) === 2);
const emptySelect = page.locator('select').last();
await emptySelect.selectOption({ index: 5 });
check('add via slot select', (await page.locator('thead th a').count()) === 3);
await page.reload({ waitUntil: 'networkidle' });
check('comparison persists across reload', (await page.locator('thead th a').count()) === 3);
await page.getByRole('button', { name: 'Clear comparison' }).click();
check('clear comparison', (await page.locator('thead th a').count()) === 0 && (await page.getByText('No vehicles selected yet.').isVisible()));

} catch (e) { check('Comparison section completed', false, String(e.message).slice(0, 240)); }
try {
/* ---------- Vehicle detail ---------- */
await go('/inventory/mazda-rx-7-spirit-r-type-a-fd3s');
check('detail shows chassis code', (await page.getByText('FD3S').count()) > 0);
check('detail shows full specification', await page.getByText('Max torque').isVisible());
await page.getByRole('button', { name: /^Enlarge photograph/ }).first().click();
check('lightbox opens', await page.locator('dialog[open]').isVisible());
await page.keyboard.press('ArrowRight');
check('lightbox advances with arrow key', (await page.locator('dialog[open]').getByText('2 / 3').count()) === 1);
await page.keyboard.press('Escape');
check('lightbox closes with Escape', (await page.locator('dialog[open]').count()) === 0);
await page.getByRole('button', { name: 'Add to comparison' }).click();
check('detail page compare toggle', (await page.getByRole('button', { name: 'Added to comparison' }).count()) === 1);
await page.getByRole('link', { name: /Inquire about this RX-7/ }).click();
await page.waitForURL(/vehicle=mazda-rx-7/);
const selected = await page.locator('select').inputValue();
check('inquiry prefilled from detail page', selected === 'mazda-rx-7-spirit-r-type-a-fd3s', selected);

} catch (e) { check('Vehicle detail section completed', false, String(e.message).slice(0, 240)); }
try {
/* ---------- Contact form ---------- */
await go('/contact');
await page.getByRole('button', { name: 'Prepare inquiry' }).click();
check('empty submit shows error summary (4 fields)', await page.getByText('4 fields need attention').isVisible());
check('invalid fields are marked aria-invalid', (await page.locator('[aria-invalid="true"]').count()) === 4);
await page.getByLabel(/Full name/).fill('Aiko Tanaka');
await page.getByLabel(/^Email/).fill('aiko@invalid');
await page.getByLabel(/^Email/).blur();
check('bad email format is rejected', await page.getByText(/format name@example.com/).first().isVisible());
// Regression: submitting while an invalid field still has focus must register the click.
await go('/contact');
await page.getByLabel(/^Email/).fill('typo@');
await page.getByRole('button', { name: 'Prepare inquiry' }).click();
check('submit click registers while a field is still focused', await page.getByText(/fields? needs? attention/).first().isVisible());
await page.getByLabel(/Full name/).fill('Aiko Tanaka');
await page.getByLabel(/^Email/).fill('aiko@example.com');
await page.getByLabel(/Interested vehicle/).selectOption('honda-nsx-na1');
await page.getByLabel(/^Message/).fill('Too short');
await page.getByLabel(/^Message/).blur();
check('short message is rejected', await page.getByText(/at least 20 characters/).first().isVisible());
await page.getByLabel(/^Message/).fill('Looking for an early NA1 with service history and original paint.');
await page.getByLabel(/^Message/).blur();
check('corrected fields clear their errors', (await page.locator('[aria-invalid="true"]').count()) === 0);
await page.getByRole('button', { name: 'Prepare inquiry' }).click();
await page.waitForSelector('text=Inquiry prepared, not sent');
check('valid submit shows honest demo confirmation', await page.getByText('nothing has been sent').isVisible());
await page.getByRole('button', { name: 'Edit this inquiry' }).click();
check('edit returns to the filled form', (await page.getByLabel(/Full name/).inputValue()) === 'Aiko Tanaka');

} catch (e) { check('Contact form section completed', false, String(e.message).slice(0, 240)); }
try {
/* ---------- Journal ---------- */
await go('/journal');
await page.getByRole('button', { name: /^Technical/ }).click();
check('journal category filter (Technical → 1)', (await page.locator('#stories-title ~ ul li, section ul li article').count()) >= 1 && page.url().includes('category=Technical'));
await go('/journal/the-kei-rebellion-sports-cars-in-660cc');
check('article shows related vehicles', (await page.getByRole('link', { name: /Cappuccino/ }).count()) > 0);
check('article shows demo editorial note', await page.getByText('A note from the editors').isVisible());

} catch (e) { check('Journal section completed', false, String(e.message).slice(0, 240)); }
try {
/* ---------- Mobile menu ---------- */
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
mobile.on('pageerror', (e) => consoleErrors.push(`mobile :: ${e.message}`));
await mobile.goto(BASE + '/', { waitUntil: 'networkidle' });
await mobile.getByRole('button', { name: 'Open menu' }).click();
check('mobile menu opens', await mobile.locator('dialog#mobile-menu[open]').isVisible());
await mobile.keyboard.press('Escape');
check('mobile menu closes with Escape', (await mobile.locator('dialog#mobile-menu[open]').count()) === 0);
await mobile.getByRole('button', { name: 'Open menu' }).click();
await mobile.locator('dialog#mobile-menu').getByRole('link', { name: /Journal/ }).click();
await mobile.waitForURL(/\/journal$/);
check('mobile menu navigates and closes', (await mobile.locator('dialog#mobile-menu[open]').count()) === 0);
await mobile.goto(BASE + '/inventory', { waitUntil: 'networkidle' });
await mobile.getByRole('button', { name: /^Filters/ }).click();
await mobile.locator('dialog[open]').getByLabel(/^Honda/).check();
await mobile.locator('dialog[open]').getByRole('button', { name: /Show 4 vehicles/ }).click();
check('mobile filter drawer applies filters', (await mobile.locator('#results-heading span').first().textContent()) === '4');
const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth - innerWidth);
check('no horizontal overflow at 390px', overflow <= 0, String(overflow));

} catch (e) { check('Mobile menu section completed', false, String(e.message).slice(0, 240)); }
/* ---------- Accessibility (axe) ---------- */
const axeRoutes = ['/', '/inventory', '/inventory/toyota-supra-rz-jza80', '/collections', '/brands', '/journal', '/journal/rotary-explained', '/compare', '/contact', '/credits'];
const violations = [];
for (const r of axeRoutes) {
  await go(r);
  await page.addScriptTag({ content: axeSource });
  const res = await page.evaluate(async () => {
    // eslint-disable-next-line no-undef
    const out = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] });
    return out.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes[0]?.target?.join(' ') }));
  });
  for (const v of res) violations.push({ route: r, ...v });
}
check('axe: no WCAG A/AA or best-practice violations', violations.length === 0, JSON.stringify(violations, null, 1));
check('no console errors during the run', consoleErrors.length === 0, consoleErrors.slice(0, 8).join('\n'));

await browser.close();
const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${!r.ok && r.detail ? `\n      ${r.detail}` : ''}`);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
