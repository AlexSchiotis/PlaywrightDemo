# Last full run

Written by `npm run test:record` from the run's own results. Do not edit by hand.

| | |
| --- | --- |
| Result | **Passed** |
| Date | 2026-12-22 12:45 UTC |
| Commit | [`8a1ecf8`](https://github.com/AlexSchiotis/qa-automation-playwright/commit/8a1ecf8e2bae442e024521f7f4f1aca66d8fe45f) |
| Scope | Full suite |
| Duration | 5.4 minutes |
| Tests | 66 tests × 3 browsers = 198, plus the login setup |

| Browser | Passed | Failed as expected | Flaky | Failed | Skipped |
| --- | --- | --- | --- | --- | --- |
| chromium | 53 | 13 | 0 | 0 | 0 |
| firefox | 53 | 13 | 0 | 0 | 0 |
| webkit | 53 | 13 | 0 | 0 | 0 |
| **Total** | 159 | 39 | 0 | 0 | 0 |

"Failed as expected" are tests marked `test.fail()`: they describe the correct behaviour of a
known defect or a deliberately broken test account, so failing is the expected result and the
run stays green. See the README.

## By spec file

| Spec | Tests | chromium | firefox | webkit |
| --- | --- | --- | --- | --- |
| `access-control/cart-after-logout.spec.js` | 2 | 2/2 ✓ | 2/2 ✓ | 2/2 ✓ |
| `access-control/checkout-step-skipping.spec.js` | 2 | 2/2 ✓ | 2/2 ✓ | 2/2 ✓ |
| `access-control/forged-session.spec.js` | 1 | 1/1 ✓ | 1/1 ✓ | 1/1 ✓ |
| `access-control/locked-out.spec.js` | 8 | 8/8 ✓ | 8/8 ✓ | 8/8 ✓ |
| `access-control/protected-pages.spec.js` | 6 | 6/6 ✓ | 6/6 ✓ | 6/6 ✓ |
| `access-control/session.spec.js` | 4 | 4/4 ✓ | 4/4 ✓ | 4/4 ✓ |
| `accessibility/a11y.spec.js` | 5 | 5/5 ✓ | 5/5 ✓ | 5/5 ✓ |
| `auth/login-errors.spec.js` | 4 | 4/4 ✓ | 4/4 ✓ | 4/4 ✓ |
| `auth/login.spec.js` | 2 | 2/2 ✓ | 2/2 ✓ | 2/2 ✓ |
| `auth/logout.spec.js` | 1 | 1/1 ✓ | 1/1 ✓ | 1/1 ✓ |
| `checkout/empty-cart.spec.js` | 2 | 2/2 ✓ | 2/2 ✓ | 2/2 ✓ |
| `checkout/form-validation.spec.js` | 4 | 4/4 ✓ | 4/4 ✓ | 4/4 ✓ |
| `checkout/purchase-flow.spec.js` | 7 | 7/7 ✓ | 7/7 ✓ | 7/7 ✓ |
| `checkout/totals.spec.js` | 7 | 7/7 ✓ | 7/7 ✓ | 7/7 ✓ |
| `inventory/sorting.spec.js` | 4 | 4/4 ✓ | 4/4 ✓ | 4/4 ✓ |
| `resilience/problem-user.spec.js` | 6 | 6/6 ✓ | 6/6 ✓ | 6/6 ✓ |
| `resilience/slow-account.spec.js` | 1 | 1/1 ✓ | 1/1 ✓ | 1/1 ✓ |

## Expected failures

- `access-control/cart-after-logout.spec.js` › a different user does not see the previous user's cart ([#4](https://github.com/AlexSchiotis/qa-automation-playwright/issues/4))
- `access-control/checkout-step-skipping.spec.js` › opening the overview without customer info sends the user back to step one ([#3](https://github.com/AlexSchiotis/qa-automation-playwright/issues/3))
- `access-control/checkout-step-skipping.spec.js` › opening the confirmation page without finishing shows no confirmation ([#5](https://github.com/AlexSchiotis/qa-automation-playwright/issues/5))
- `access-control/forged-session.spec.js` › a hand-made session cookie does not log the user in ([#2](https://github.com/AlexSchiotis/qa-automation-playwright/issues/2))
- `access-control/locked-out.spec.js` › refused login does not create a session cookie ([#6](https://github.com/AlexSchiotis/qa-automation-playwright/issues/6))
- `checkout/empty-cart.spec.js` › an order cannot be completed when the cart is empty from the start ([#1](https://github.com/AlexSchiotis/qa-automation-playwright/issues/1))
- `checkout/empty-cart.spec.js` › an order cannot be completed after every product is removed ([#1](https://github.com/AlexSchiotis/qa-automation-playwright/issues/1))
- `resilience/problem-user.spec.js` › each product shows its own image (deliberate fault of the test account)
- `resilience/problem-user.spec.js` › sorting by price reorders the products (deliberate fault of the test account)
- `resilience/problem-user.spec.js` › every product can be added to the cart (deliberate fault of the test account)
- `resilience/problem-user.spec.js` › a product can be removed from the products page (deliberate fault of the test account)
- `resilience/problem-user.spec.js` › a product link opens that product (deliberate fault of the test account)
- `resilience/problem-user.spec.js` › the customer details form keeps the last name (deliberate fault of the test account)
