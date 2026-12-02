import { test, expect } from './fixtures';

test.describe('pre-rendered pages', () => {
  for (const path of ['/', '/inventory', '/inventory/toyota-supra-rz-jza80', '/journal/rotary-explained', '/timeline', '/numbers', '/decoder']) {
    test(`${path} ships content and its own head, then hydrates cleanly @mobile`, async ({ page, request }) => {
      const html = await (await request.get(path)).text();
      expect(html).toMatch(/<div id="root"><[a-z]/); // markup present before any JS runs
      expect(html).toContain('<link rel="canonical"');
      await page.goto(path);
      await expect(page.locator('h1').first()).toBeVisible();
    });
  }

  test('a car page has its own title, Open Graph card and structured data', async ({ request }) => {
    const html = await (await request.get('/inventory/honda-nsx-na1')).text();
    expect(html).toContain('<title>Honda NSX (NA1), 1991 — Kuronami Garage</title>');
    expect(html).toMatch(/<meta property="og:image" content="[^"]+\/og\/na1-1\.jpg"/);
    const ld = JSON.parse(html.match(/<script id="ld-json" type="application\/ld\+json">(.*?)<\/script>/)![1]);
    expect(ld['@graph'][0]).toMatchObject({ '@type': 'Car', vehicleModelDate: '1991' });
  });

  test('unknown paths fall back to the app and show its 404 page', async ({ page }) => {
    await page.goto('/inventory/not-a-car');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page is not in the archive.');
  });
});

test.describe('inventory', () => {
  test('filters by maker and keeps the state in the URL', async ({ page }) => {
    await page.goto('/inventory');
    await page.locator('aside').getByLabel(/^Mazda/).check();
    await expect(page).toHaveURL(/brand=mazda/);
    await expect(page.locator('#results-heading')).toContainText('Showing 3 of 25 vehicles');
    await page.reload();
    await expect(page.locator('#results-heading')).toContainText('Showing 3 of 25 vehicles');
  });

  test('search ignores hyphens: "gtr" finds every GT-R', async ({ page }) => {
    await page.goto('/inventory');
    await page.getByRole('searchbox', { name: 'Search the inventory' }).fill('gtr');
    await expect(page.locator('#results-heading')).toContainText('Showing 4 of 25 vehicles');
  });
});

test.describe('comparison', () => {
  test('cars added from the inventory appear side by side and survive a reload', async ({ page }) => {
    await page.goto('/inventory');
    await page.getByRole('button', { name: 'Add Nissan Skyline GT-R to comparison' }).click();
    await page.getByRole('button', { name: 'Add Toyota Supra RZ to comparison' }).click();
    await expect(page.getByRole('link', { name: 'Compare vehicles, 2 selected' })).toBeVisible();
    await page.getByRole('complementary', { name: 'Vehicle comparison' }).getByRole('link', { name: /Compare/ }).click();
    await expect(page).toHaveURL(/\/compare$/);
    const table = page.getByRole('table');
    await expect(table.getByRole('link', { name: 'Skyline GT-R', exact: true })).toBeVisible();
    await expect(table.getByRole('link', { name: 'Supra RZ' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('link', { name: 'Compare vehicles, 2 selected' })).toBeVisible();
  });
});

test.describe('quick search', () => {
  test('Ctrl+K finds a car by chassis code and opens it with the keyboard', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const box = page.getByRole('combobox', { name: /Search cars/ });
    await expect(box).toBeFocused();
    await box.fill('bnr34');
    await expect(page.getByRole('option').first()).toContainText('Skyline GT-R V-Spec II');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/inventory\/nissan-skyline-gt-r-v-spec-ii-bnr34$/);
  });

  test('the header button opens it on a phone @mobile', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Search the site' }).click();
    await page.getByRole('combobox').fill('rotary');
    await page.getByRole('option', { name: /Rotary, Explained/ }).click();
    await expect(page).toHaveURL(/\/journal\/rotary-explained$/);
  });
});

test.describe('decoder', () => {
  test('explains a code with an emissions prefix and links to the car', async ({ page }) => {
    await page.goto('/decoder');
    await page.getByLabel('Chassis code', { exact: true }).fill('E-JZA80');
    await page.getByRole('button', { name: 'Decode' }).click();
    await expect(page.getByRole('heading', { name: 'E-JZA80 decoded' })).toBeVisible();
    await expect(page.getByText('JZ engine family, here the 2JZ-GTE twin-turbo six.')).toBeVisible();
    await expect(page.getByRole('link', { name: /Supra RZ/ })).toHaveAttribute('href', '/inventory/toyota-supra-rz-jza80');
  });
});

test.describe('charts', () => {
  test('the 280 PS chart shows a tooltip on keyboard focus and has a table view', async ({ page }) => {
    await page.goto('/numbers');
    const chart = page.getByRole('figure').filter({ hasText: 'Catalogue power by model year' });
    await chart.getByRole('link', { name: /^Toyota Supra RZ: 280 PS/ }).focus();
    await expect(chart.getByText('1994 · JZA80')).toBeVisible();
    await chart.getByText('View as table').click();
    await expect(chart.getByRole('table').locator('tbody tr')).toHaveCount(25);
  });

  test('the power scatter switches its axis', async ({ page }) => {
    await page.goto('/numbers');
    const chart = page.getByRole('figure').filter({ hasText: 'Power against' });
    await chart.getByRole('button', { name: 'PS per litre' }).click();
    await expect(chart.getByRole('button', { name: 'PS per litre' })).toHaveAttribute('aria-pressed', 'true');
    await expect(chart).toContainText('Small engines can work the hardest');
  });

  test('the timeline fills its detail card from keyboard focus', async ({ page }) => {
    await page.goto('/timeline');
    await page.getByRole('link', { name: /^Mazda RX-7 Spirit R Type A, 2002/ }).focus();
    await expect(page.getByText('built 1991–2002')).toBeVisible();
  });
});

test.describe('ways into the timeline, charts and decoder', () => {
  test('the homepage links to all three', async ({ page }) => {
    await page.goto('/');
    const section = page.getByRole('region', { name: 'Other ways into the archive' });
    for (const [name, url] of [
      ['Six decades on one line', /\/timeline$/],
      ['The archive in numbers', /\/numbers$/],
      ['What does BNR32 mean?', /\/decoder$/],
    ] as const) {
      await page.goto('/');
      await section.getByRole('link', { name: new RegExp(name.replace('?', '\?')) }).click();
      await expect(page).toHaveURL(url);
    }
  });

  test('a detail page opens the timeline on its own car', async ({ page }) => {
    await page.goto('/inventory/mazda-rx-7-spirit-r-type-a-fd3s');
    await page.getByRole('link', { name: 'See it on the timeline' }).click();
    await expect(page).toHaveURL(/\/timeline\?car=mazda-rx-7-spirit-r-type-a-fd3s$/);
    await expect(page.getByText('built 1991–2002')).toBeVisible();
  });

  test('the 280 PS story links to the charts', async ({ page }) => {
    await page.goto('/journal/the-280-ps-gentlemens-agreement');
    await page.getByRole('link', { name: /More charts in The archive in numbers/ }).click();
    await expect(page).toHaveURL(/\/numbers$/);
  });
});
