import { defineConfig, devices } from '@playwright/test';

const deployedBaseURL = process.env.SNKRS_BASE_URL;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,
  reporter: 'list',
  use: {
    baseURL: deployedBaseURL || 'http://127.0.0.1:5186',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: deployedBaseURL
    ? undefined
    : {
        command: 'npm run preview',
        url: 'http://127.0.0.1:5186',
        reuseExistingServer: !process.env.CI,
      },
});
