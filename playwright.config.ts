import { defineConfig, devices } from '@playwright/test';
import { environment } from './config/environment';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit-results.xml' }],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace for failed tests. See https://playwright.dev/docs/trace-viewer */
  baseURL: environment.baseURL,
  testIdAttribute: 'data-test',
  trace: 'retain-on-failure',
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
  },



  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      testIgnore: [
        '**/unit/**/*.spec.ts',
        '**/api/**/*.spec.ts',
        '**/example.spec.ts',
        ...(process.env.PLAYWRIGHT_AGENT_MODE === 'true'
          ? []
          : ['**/seed.spec.ts']),
      ],
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      testIgnore: [
        '**/unit/**/*.spec.ts',
        '**/api/**/*.spec.ts',
        '**/example.spec.ts',
        '**/seed.spec.ts',
      ],
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      testIgnore: [
        '**/unit/**/*.spec.ts',
        '**/api/**/*.spec.ts',
        '**/example.spec.ts',
        '**/seed.spec.ts',
      ],
      use: { ...devices['Desktop Safari'] },
    },

    {
      name: 'unit',
      testMatch: '**/unit/**/*.spec.ts',
      use: {
        trace: 'off',
        screenshot: 'off',
        video: 'off',
      },
    },

    {
      name: 'api',
      testMatch: '**/api/**/*.spec.ts',
      use: {
        baseURL: 'https://jsonplaceholder.typicode.com',
        screenshot: 'off',
        video: 'off',
        trace: 'off',
      },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
