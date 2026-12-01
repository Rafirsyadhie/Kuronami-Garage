import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests against the production build (pre-rendered pages and all),
 * served like Vercel by scripts/serve-dist.mjs. Run `npm run build` first.
 *
 * Locally you can reuse an installed browser instead of downloading one:
 *   PW_CHANNEL=msedge npm run test:e2e
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4317',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: process.env.PW_CHANNEL } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: process.env.PW_CHANNEL }, grep: /@mobile/ },
  ],
  webServer: {
    command: 'node scripts/serve-dist.mjs 4317',
    url: 'http://localhost:4317',
    reuseExistingServer: !process.env.CI,
  },
});
