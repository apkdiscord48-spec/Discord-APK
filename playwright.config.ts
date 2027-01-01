import { defineConfig } from '@playwright/test';

/** Runs against the production build: `npm run build`, then `npm test`. */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 2,
  timeout: 30_000,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4321', channel: 'chrome', viewport: { width: 1440, height: 900 }, launchOptions: { args: ['--host-resolver-rules=MAP *.googletagmanager.com 127.0.0.1:9, MAP *.google-analytics.com 127.0.0.1:9, MAP bellnewyork.org 127.0.0.1:9'] } },
  projects: [{ name: 'chrome' }],
  webServer: { command: 'npx astro preview --ignore-lock', url: 'http://localhost:4321/', reuseExistingServer: true },
});
