import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4399', trace: 'off' },
  projects: [
    { name: 'movil', use: { ...devices['Pixel 5'], viewport: { width: 360, height: 780 } } },
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'npm run build && npx astro preview --port 4399 --ignore-lock',
    url: 'http://localhost:4399',
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
