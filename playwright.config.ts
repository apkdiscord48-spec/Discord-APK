import { defineConfig } from '@playwright/test';

/** Runs against the production build: `npm run build`, then `npm test`. */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 2,
  timeout: 30_000,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4321', channel: 'chrome', viewport: { width: 1440, height: 900 } },
  projects: [{ name: 'chrome' }],
  webServer: { command: 'npx astro preview --ignore-lock', url: 'http://localhost:4321/', reuseExistingServer: true },
});
