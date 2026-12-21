# saucedemo.com Playwright tests

End-to-end tests for https://www.saucedemo.com, run on Chromium, Firefox and WebKit.

## Setup

```bash
npm install
npx playwright install
cp .env.example .env    # then fill in the values
```

For CI, add a repository secret named `ENV_FILE` (Settings → Secrets and variables → Actions)
and paste the full contents of your `.env` into it.

## Running

| Command | What it runs |
| --- | --- |
| `npm test` | Every test on all three browsers |
| `npm run test:chromium` (or `:firefox`, `:webkit`) | Every test on one browser |
| `npm run test:auth` | `tests/auth` only |
| `npm run test:access-control` | `tests/access-control` only |
| `npm run test:checkout` | `tests/checkout` only |
| `npm run test:resilience` | `tests/resilience` only |
| `npm run test:headed` | All tests with the browser window visible |
| `npm run test:ui` | Playwright's interactive UI mode |
| `npm run report` | Opens the last HTML report |

## Layout

```
.env                     Secrets: usernames, password, base URL (git-ignored)
.env.example             Template for .env, committed
config/credentials.js    The only code that reads secrets: getUser('standard')
data/testData.js         Non-secret test data: product names, customer info, expected messages
pages/                   One class per screen: locators plus that screen's actions
  components/Header.js   Header and side menu shared by logged-in pages
flows/                   Multi-page workflows built from page objects (login, checkout)
fixtures/test.js         Gives tests their page objects and flows; import test/expect from here
tests/
  auth/                  Login and logout
  access-control/        Pages that need a login, and per-user restrictions
  checkout/              Cart and checkout flow
  resilience/            Users with broken or slow behaviour (problem_user, performance_glitch_user, error_user)
docs/                    Project documentation
.github/workflows/       CI: runs each browser as its own job and uploads the HTML report
playwright.config.ts     Runner and browser configuration
```

## Writing a test

```js
import { test, expect } from '../../fixtures/test.js';
import { products, customer, messages } from '../../data/testData.js';

test('standard user can buy a backpack', async ({ authFlow, checkoutFlow, checkoutCompletePage }) => {
  await authFlow.loginAndWaitForInventory('standard');
  await checkoutFlow.completeOrder([products.backpack], customer);
  await expect(checkoutCompletePage.completeHeader).toHaveText(messages.orderComplete);
});
```

Rules of thumb:
- Tests do the assertions; page objects and flows do not.
- Tests refer to users by key (`'standard'`, `'lockedOut'`) and never contain credentials.
- Prefer retrying assertions on locators (`expect(locator).toHaveText(...)`) over reading
  values with `getItemNames()` and comparing them, since the retrying form waits for the page.
- A new screen gets a new class in `pages/`, an export in `pages/index.js` and a fixture in `fixtures/test.js`.

## Test users

saucedemo lists its users on the login page. They all use the password `secret_sauce`:
`standard_user`, `locked_out_user`, `problem_user`, `performance_glitch_user`, `error_user`, `visual_user`.
