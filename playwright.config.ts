import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // FULLY_PARALLEL=1 switches distribution from whole files to individual tests.
  fullyParallel: process.env.FULLY_PARALLEL === '1',
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4174' },
  webServer: { command: 'node server.mjs', url: 'http://127.0.0.1:4174/work/0', reuseExistingServer: true },
});
