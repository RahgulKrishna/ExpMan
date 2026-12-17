import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  timeout: 30000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:5174', ...devices['Pixel 7'], acceptDownloads: true },
  webServer: { command: 'node scripts/serve.mjs 5174', url: 'http://localhost:5174', reuseExistingServer: !process.env.CI },
});
