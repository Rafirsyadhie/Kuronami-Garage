import { test as base, expect } from '@playwright/test';

/**
 * - Navigation waits until the app is interactive (html[data-ready], set once
 *   React has hydrated), so tests never click pre-rendered markup that has no
 *   handlers yet.
 * - Every test fails if the page logs an error or throws: that is how a
 *   hydration mismatch or a broken route shows up.
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  page: async ({ page }, use) => {
    const ready = () => page.waitForSelector('html[data-ready]', { state: 'attached' });
    const goto = page.goto.bind(page);
    const reload = page.reload.bind(page);
    page.goto = async (...args) => {
      const res = await goto(...args);
      await ready();
      return res;
    };
    page.reload = async (...args) => {
      const res = await reload(...args);
      await ready();
      return res;
    };
    await use(page);
  },
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      page.on('pageerror', (e) => errors.push(e.message));
      await use(errors);
      expect(errors, 'console errors').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
