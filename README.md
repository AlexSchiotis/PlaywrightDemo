# Test strategy: saucedemo.com

End-to-end tests for [saucedemo.com](https://www.saucedemo.com), Sauce Labs' public demo shop,
written with Playwright and JavaScript. They run on Chromium, Firefox and WebKit.

This document explains what the suite tests and why, what it leaves out, what it found, and
where its results can't be trusted. For how to write tests in this project, see
[docs/writing-tests.md](docs/writing-tests.md). For which tests cover which risk, see
[docs/test-plan.md](docs/test-plan.md).

**Latest report:** https://alexschiotis.github.io/qa-automation-playwright/ (updated by every full run on `main`: nightly, or started by hand)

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
- **Cross-browser:** every test runs on all three browser engines.

**Planned, not yet written:** the deliberately broken test accounts (slow and faulty users).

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
5. **Accessibility, browsing, resilience.** These matter but cost less when they fail. Each key
   page gets one automated accessibility scan, each sort option one test; resilience is planned next.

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

## Running the tests

### Locally

```bash
npm install
npx playwright install
cp .env.example .env    # then fill in the test users and password
npm test                # all tests, all browsers
```

| Command | Runs |
| --- | --- |
| `npm run test:smoke` | The smoke tests only, about a minute |
| `npm run test:regression` | Everything except the smoke tests |
| `npm run test:auth` (also `:access-control`, `:checkout`, `:inventory`, `:a11y`) | One risk area |
| `npm run test:chromium` (also `:firefox`, `:webkit`) | One browser |
| `npm run test:ui` | Playwright's interactive mode, for debugging |
| `npm run report` | Opens the last HTML report |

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
- Test credentials come from a repository secret named `ENV_FILE`. They are never in the code.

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
- **Two workarounds retry a single action.** These are deliberate exceptions to the retry note
  above. Each one is documented where it's used:
  - The side menu is reopened if it reports itself open while hidden (WebKit) or ignores a
    click (Firefox).
  - A checkout field is typed into again if the form clears it right after appearing (WebKit).
  Both problems only happen within milliseconds of a page opening, faster than a person could
  act, but it does mean the suite can't detect them.
- **WebKit is not Safari.** Playwright's WebKit build behaves like Safari for most purposes, but
  it isn't the browser customers use.
- **The accessibility scans are not an accessibility audit.** axe only checks rules a machine can
  decide, roughly a third of WCAG. Keyboard use, screen-reader announcements and whether text
  makes sense still need a person. Where axe can't decide (usually colour contrast over an image
  or gradient), the test passes and lists the rule under "needs review" in the report; the full
  axe output is attached to each test.
