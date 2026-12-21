// Loads .env into process.env before anything else runs, so
// config/credentials.js can read the test users and password.
import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';
import { storageStatePath } from './config/auth.js';

/**
 * Playwright configuration for saucedemo.com.
 * Full reference: https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  // Where Playwright looks for test files. Every *.spec.js under tests/
  // (auth, access-control, checkout, resilience) is picked up.
  testDir: './tests',

  // Run test files in parallel, and also the tests inside a single file.
  // Each test gets a fresh browser context, so they don't share state.
  fullyParallel: true,

  // On CI, fail the run if someone left a `test.only` in the code, so a
  // run can't quietly skip the rest of the suite.
  forbidOnly: !!process.env.CI,

  // Retry failed tests twice on CI to absorb network flakiness against a
  // public site. Locally, 0 retries so failures show up right away.
  retries: process.env.CI ? 2 : 0,

  // Number of parallel worker processes. On CI, one worker keeps the run
  // stable on small runners. Locally, undefined means Playwright picks
  // based on your CPU cores.
  workers: process.env.CI ? 1 : undefined,

  // Max time for one test, including hooks (ms).
  timeout: 30_000,

  // Max time for a single expect() assertion to retry until it passes (ms).
  expect: {
    timeout: 5_000,
  },

  // Reporters: 'list' prints results to the terminal; 'html' writes a
  // browsable report to playwright-report/ (open it with `npm run report`).
  // open: 'never' stops the report from popping up in a browser on its own.
  //
  // On CI each browser runs in its own job, so each job also writes a
  // 'blob' report (raw results). A later job merges the three blobs into
  // one HTML report for GitHub Pages. BLOB_NAME (set per job in the
  // workflow) keeps the file names apart so they don't overwrite each other.
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ...(process.env.CI
      ? [['blob', { fileName: `report-${process.env.BLOB_NAME ?? 'ci'}.zip` }] as const]
      : []),
  ],

  // Where screenshots, videos and traces from test runs are written.
  outputDir: 'test-results',

  // Settings shared by every project (browser) below.
  use: {
    // Lets tests call page.goto('/') or page.goto('/inventory.html')
    // instead of repeating the full URL. Can be overridden with BASE_URL in .env.
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',

    // saucedemo identifies elements with data-test="..." attributes.
    // This makes page.getByTestId('username') match data-test="username".
    testIdAttribute: 'data-test',

    // Record a trace (DOM snapshots, network, console, step timeline) only
    // when a test fails and is retried. Open it with `npx playwright show-trace`.
    trace: 'on-first-retry',

    // Take a screenshot only when a test fails.
    screenshot: 'only-on-failure',

    // Record video for every test, but keep it only for failed ones.
    video: 'retain-on-failure',

    // Max time for a single action such as click() or fill() (ms).
    // 0 means no limit, so we set one to make hangs fail fast.
    actionTimeout: 10_000,

    // Max time for page.goto() and other navigations (ms).
    navigationTimeout: 15_000,
  },

  projects: [
    // Logs in once through the real form and saves the session to
    // playwright/.auth/. Runs only *.setup.js files, which the browser
    // projects below never pick up (their default match is *.spec.js).
    {
      name: 'setup',
      testMatch: /.*\.setup\.js/,
      use: { ...devices['Desktop Chrome'] },
    },

    // One project per browser engine. Each runs the whole suite, after
    // setup has finished, and every test starts from the saved session.
    // Specs that must start logged out override this with
    // test.use({ storageState: loggedOutState }).
    // devices[...] presets set viewport, user agent and device scale factor.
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
