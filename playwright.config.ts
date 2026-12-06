import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',

  /* A single test must never take longer than this, including all waits. */
  timeout: 30_000,
  expect: { timeout: 5_000 },

  fullyParallel: true,
  forbidOnly: isCI,
  /* Retries only in CI: locally a flaky test should fail loudly, not hide. */
  retries: isCI ? 2 : 0,
  /* Kept moderate: we run against a shared public site. */
  workers: isCI ? 2 : 4,

  reporter: isCI
    ? [['list'], ['html', { open: 'never' }], ['github'], ['json', { outputFile: 'reports/results.json' }]]
    : [['list'], ['html', { open: 'on-failure' }], ['json', { outputFile: 'reports/results.json' }]],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://playwright-playground.com',
    testIdAttribute: 'data-testid',

    /* Failure evidence: kept only when a test fails, so passing runs stay cheap. */
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },

  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
  ],
});
