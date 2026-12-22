import { defineConfig, devices } from '@playwright/test';
import { storageStatePath } from './config/auth.js';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  // On CI each browser job also writes a blob report, merged into one HTML report by the workflow.
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    // Read by scripts/record-run.js to write docs/last-run.md.
    ['json', { outputFile: 'test-results/results.json' }],
    ...(isCI ? [['blob', { fileName: `report-${process.env.BLOB_NAME ?? 'ci'}.zip` }]] : []),
  ],
  outputDir: 'test-results',

  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },

  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.js/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: storageStatePath('standard') },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: storageStatePath('standard') },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], storageState: storageStatePath('standard') },
      dependencies: ['setup'],
    },
  ],
});
