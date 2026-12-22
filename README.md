# Test strategy: saucedemo.com

[![Playwright Tests](https://github.com/AlexSchiotis/qa-automation-playwright/actions/workflows/playwright.yml/badge.svg)](https://github.com/AlexSchiotis/qa-automation-playwright/actions/workflows/playwright.yml)

End-to-end tests for [saucedemo.com](https://www.saucedemo.com), Sauce Labs' public demo shop,
written with Playwright and JavaScript. They run on Chromium, Firefox and WebKit.

This document explains what the suite tests and why, what it leaves out, what it found, and
where its results can't be trusted. For which tests cover which risk, see
[docs/test-plan.md](docs/test-plan.md). For how to add a test, see [Adding a test](#adding-a-test).

**Latest report:** https://alexschiotis.github.io/qa-automation-playwright/ (updated by every full run on `main`: nightly, or started by hand)

**Last recorded run:** [docs/last-run.md](docs/last-run.md), written by `npm run test:record`

## Scope

**In scope:** what a customer does to buy something, and what stops the wrong person from doing it.

- **Authentication:** logging in with valid, invalid, empty and locked-out credentials.
- **Sessions:** logging out, the back button after logout, what the session cookie controls.
- **Access control:** reaching pages without a login, with a locked-out account, or by skipping a
  checkout step.
- **Purchase flow:** buying each product in the shop from start to confirmation.
- **Checkout validation:** each required field on the customer form.
- **Prices and totals:** that a product's price is the same on every page, and that the
  subtotal, tax and total add up.
- **Sorting:** each sort option on the products page, checked against the names and prices
  actually shown.
- **Accessibility:** an automated WCAG 2.1 and 2.2 AA scan of the login, products, cart,
  checkout and confirmation pages.
- **Slow and faulty accounts:** a full purchase with the slow test account, and what the faulty
  account breaks (see [Deliberately broken test accounts](#deliberately-broken-test-accounts)).
- **Cross-browser:** every test runs on all three browser engines.

### Deliberately excluded

| Excluded | Why |
| --- | --- |
| Load and performance testing | It's a shared public site that we don't own. Putting load on it would be abusive and would measure Sauce Labs' hosting, not anything we control. |
| Security testing beyond access control | Attacking a third-party site needs its owner's permission, which we don't have. The access-control tests only use the site as a normal visitor would. |
| Visual regression (`visual_user`) | Screenshot comparisons need a baseline per browser and operating system, and they break whenever Sauce Labs restyles the site. That's a high maintenance cost for a demo we can't change. |
| API tests | There is no API to test. The app runs entirely in the browser (see [Known limitations](#known-limitations)). |
| Payment, shipping and quantities | They are fixed or fake on this site: one test card, one shipping option, and no quantity control. |
| Mobile viewports and branded browsers | Playwright's engine builds cover rendering differences. Real Safari, Chrome and Edge, and phone layouts, would need a device cloud. |

## How tests are prioritised

Risk is judged by what a failure would cost a real shop, and how likely it is to happen.
The most expensive failures are tested first and most thoroughly:

1. **Checkout and pricing.** Wrong totals or broken purchases lose money directly. Every
   product is bought in its own test, and every price is checked on every page that shows it.
2. **Access control and sessions.** A data leak between customers, or an order placed without
   the required details, is a legal and trust problem. Each protected page has its own test.
3. **Authentication.** It has a high impact but little logic, so a small set of tests covers it.
4. **Validation.** Missing details produce bad orders, but they are easy to spot and fix.
5. **Accessibility, browsing, resilience.** These matter but cost less when they fail, so each
   gets a light layer: one accessibility scan per key page, one test per sort option, and one
   test per fault of the deliberately broken accounts.

Within each area, a test is one scenario with its own name. When a test fails, the report shows
which product, page or field is affected without anyone having to read the test's code.

## Issues found

Each defect has a test that describes the **correct** behaviour, marked `test.fail()`. While the
defect exists, the test fails "as expected" and the run stays green. When the defect is fixed,
the test passes, Playwright reports "expected to fail, but passed", and the run goes red as a
reminder to remove the marker.

Severity is judged as if this were a real shop:

- **Critical:** anyone could get access or data they shouldn't.
- **High:** wrong orders, or one customer's data shown to another.
- **Medium:** misleading but no direct harm.
- **Low:** cosmetic, or harmless in practice.

| # | Issue | Severity | Covered by |
| --- | --- | --- | --- |
| [#1](https://github.com/AlexSchiotis/qa-automation-playwright/issues/1) | An empty cart can be checked out: the order completes with a $0.00 total | High | `checkout/empty-cart.spec.js` |
| [#2](https://github.com/AlexSchiotis/qa-automation-playwright/issues/2) | Login can be bypassed: setting the cookie `session-username=standard_user` by hand opens the shop without a password | Critical | `access-control/forged-session.spec.js` |
| [#3](https://github.com/AlexSchiotis/qa-automation-playwright/issues/3) | The checkout overview opens without customer details, and **Finish** completes the order | High | `access-control/checkout-step-skipping.spec.js` |
| [#4](https://github.com/AlexSchiotis/qa-automation-playwright/issues/4) | After logout, the next user on the same browser sees the previous user's cart | High | `access-control/cart-after-logout.spec.js` |
| [#5](https://github.com/AlexSchiotis/qa-automation-playwright/issues/5) | The order confirmation page opens without any order being placed | Medium | `access-control/checkout-step-skipping.spec.js` |
| [#6](https://github.com/AlexSchiotis/qa-automation-playwright/issues/6) | A refused (locked-out) login still creates a session cookie, though access stays refused | Low | `access-control/locked-out.spec.js` |
| [#7](https://github.com/AlexSchiotis/qa-automation-playwright/issues/7) | On WebKit, after a page is opened directly, the side menu sometimes reports itself open while it is hidden | Low | Not detected: the tests work around it (see [Known limitations](#known-limitations)) |

## Deliberately broken test accounts

Sauce Labs provides test accounts that misbehave on purpose. They aren't defects, so they're
not in the issues table, but they show whether the tests cope with a slow or faulty shop.

**`performance_glitch_user` (slow).** The page freezes for about 5 seconds when logging in,
sorting, and going back to the products page after an order. A single click can take over 8
seconds on Firefox. `resilience/slow-account.spec.js` buys a product with this account using only
Playwright's built-in waiting, never a fixed sleep. That file alone allows 20 seconds per action
and per check, against the usual 10 and 5, so a slow page anywhere else still fails the run.
With the usual limits, the same test fails.

**`problem_user` (faulty).** Checked on all three browsers:

| What breaks | What happens |
| --- | --- |
| Product images | Every product shows the same placeholder image |
| Sorting | Choosing a sort order does nothing |
| Adding to the cart | Does nothing for Bolt T-Shirt, Fleece Jacket and the red T-shirt |
| Removing on the products page | Does nothing |
| Product links | Each opens the next product's page; Fleece Jacket opens "ITEM NOT FOUND" |
| Customer details form | Typing a last name overwrites the first name and leaves the last name empty, so checkout stops at "Last Name is required" |

The last row means this account can't buy anything. `resilience/problem-user.spec.js` has one
test per row. Each describes the correct behaviour and is marked `test.fail()`, like the issues
above. If Sauce Labs changes the account, a test passes unexpectedly and the run goes red, so
this table can't quietly go out of date.

## Running the tests

### Locally

```bash
npm install
npx playwright install
npm test                # all tests, all browsers
```

| Command | Runs |
| --- | --- |
| `npm run test:smoke` | The smoke tests only, about a minute |
| `npm run test:regression` | Everything except the smoke tests |
| `npm run test:auth` (also `:access-control`, `:checkout`, `:inventory`, `:a11y`, `:resilience`) | One risk area |
| `npm run test:chromium` (also `:firefox`, `:webkit`) | One browser |
| `npm run test:ui` | Playwright's interactive mode, for debugging |
| `npm run report` | Opens the last HTML report |
| `npm run test:record` | The full suite, then writes the results to `docs/last-run.md` |

### In CI

Every test is tagged either `@smoke` or `@regression`. The smoke set is five tests per browser:
logging in, logging out, one protected page, the product-list check and one full purchase. If
any of them fails, the shop is broken. Everything else, including the known-defect tests, is
`@regression`.

| Trigger | Runs | Why |
| --- | --- | --- |
| Push to `main` | `@smoke` | Fast feedback that the main paths still work |
| Pull request to `main` | Everything | Nothing is merged without the full suite |
| Nightly (03:00 UTC) | Everything | Catches changes on the live site, which we don't control |
| Started by hand from the Actions tab | Everything | Re-checking, and refreshing the published report |

The full suite is run without any `--grep`, not as `@smoke|@regression`, so a test someone forgot
to tag still runs.

- Each browser runs as its own job. If one browser fails, the others still finish.
- Each job uploads its own HTML report. A final job merges them into one report.
- Full runs on `main` (nightly or by hand) publish the merged report to the URL at the top of
  this page and link it in the run's summary. Smoke runs don't, so the public report always
  covers the whole suite.
- The test credentials are published on the site's login page, so they live in the test data;
  real credentials would come from the environment.

### How tags combine with browsers

`--grep` picks tests by title, and a test's tags count as part of its title. `--project` picks
browsers. The two filters are independent, so `--grep @smoke --project=firefox` runs the smoke
tests on Firefox only. The login setup has no tag, but it still runs: a project another project
depends on always runs in full, whatever `--grep` says.

### A note on retries

CI retries a failed test up to twice; locally it doesn't retry at all. **Retries hide flakiness
rather than fix it.** They exist to survive infrastructure errors, such as a network blip
reaching the public demo site or a slow CI runner, not to rescue bad tests. A test that passes
only on retry is marked "flaky" in the report. It should be treated as a bug, in the test or in
the app, and not counted as a pass.

## Adding a test

```
data/testData.js     Users, products, customer details, expected messages
pages/               One class per screen: its locators and actions (shared header in components/)
flows/               Steps that span several pages: logging in, checking out
fixtures/test.js     Gives each test its page objects and flows
tests/<area>/        The specs, one folder per risk area
```

- Import `test` and `expect` from `fixtures/test.js`, not from `@playwright/test`.
- Selectors live only in `pages/`. A new screen gets a class there, an export in
  `pages/index.js` and a fixture in `fixtures/test.js`.
- Every test starts logged in as `standard_user`: the `setup` project logs in once per run and
  saves the session. Start with `authFlow.openInventoryLoggedIn()`. To start logged out instead,
  add `test.use({ storageState: loggedOutState })`.
- Tag each test `@smoke` or `@regression`.

## Known limitations

Testing a public demo app limits what a passing run can prove:

- **There is no backend.** Logging in only sets a cookie in the browser, and an "order" only
  clears the cart and shows a confirmation. Nothing is stored anywhere, so the tests can't
  confirm that an order really exists. They can only check what the screen shows.
- **The site can change without notice.** Sauce Labs updates it whenever they like, so a test
  can break because of a change on their side rather than a defect. A guard test fails if the
  product list changes, so the per-product tests can't quietly go out of date.
- **Defects won't be fixed.** The issues above are tracked in this repository, not reported to
  Sauce Labs. The `test.fail()` markers will most likely stay.
- **Sessions expire after 10 minutes.** The suite logs in once per run and reuses that session,
  so a single run longer than 10 minutes would start failing partway through.
- **Three workarounds retry a single action.** These are deliberate exceptions to the retry note
  above. Each one is documented where it's used:
  - The side menu is reopened if it reports itself open while hidden (WebKit) or ignores a
    click (Firefox).
  - A checkout field is typed into again if the form clears it right after appearing (WebKit).
  - **Checkout** on the cart page is clicked again if the first click is ignored (Firefox).
  These problems only happen within milliseconds of a page opening, faster than a person could
  act, but it does mean the suite can't detect them.
- **WebKit is not Safari.** Playwright's WebKit build behaves like Safari for most purposes, but
  it isn't the browser customers use.
- **The accessibility scans are not an accessibility audit.** axe only checks rules a machine can
  decide, roughly a third of WCAG. Keyboard use, screen-reader announcements and whether text
  makes sense still need a person. Where axe can't decide (usually colour contrast over an image
  or gradient), the test passes and lists the rule under "needs review" in the report; the full
  axe output is attached to each test.
