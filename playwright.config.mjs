import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.js',
  timeout: 60000, // the voice tests listen to a real recording, about 20 s each
  fullyParallel: true, // each test has a browser of its own
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:5174', ...devices['Pixel 7'], acceptDownloads: true },
  webServer: { command: 'node scripts/serve.mjs 5174', url: 'http://localhost:5174', reuseExistingServer: !process.env.CI },
});
