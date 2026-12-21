# Test plan: traceability

One row per risk area: what could go wrong, which tests cover it, and what is deliberately left
out. Paths are relative to `tests/`. Every test runs on Chromium, Firefox and WebKit.

**Status:** **Covered**: tests exist and pass. **Known defect**: a test describes the correct
behaviour and is marked `test.fail()` (see the issues table in the [README](../README.md#issues-found)).
**Excluded**: out of scope on purpose (reasons in the
[README](../README.md#deliberately-excluded)).

| Risk area | What could go wrong | Priority | Covered by | Status | Out of scope |
| --- | --- | --- | --- | --- | --- |
| Authentication | The wrong person gets in, or the right person can't | High | `auth/login.spec.js`: valid login; locked-out message<br>`auth/login-errors.spec.js`: empty username, empty password, wrong password, unknown user | Covered | Password reset and sign-up (the site has neither); brute-force and rate limiting (no backend, and not ours to attack) |
| Sessions | Logging out doesn't really end the session | High | `auth/logout.spec.js`: logout returns to login<br>`access-control/session.spec.js`: saved session has the cookie; back button after logout; logout removes the cookie; deleting the cookie logs out<br>`access-control/forged-session.spec.js`: a hand-made cookie must not log in | Covered; 1 known defect (a hand-made cookie logs in without a password) | Session expiry (10 minutes; a test would have to wait that long); several tabs at once |
| Access without login | Shop pages open for someone who isn't logged in | High | `access-control/protected-pages.spec.js`: one test per protected page (products, product detail, cart, the three checkout steps) | Covered | User roles and permissions (the site has none) |
| Locked-out account | A blocked user can still use the shop | High | `access-control/locked-out.spec.js`: exact message; refused on each protected page; no session cookie after a refused login | Covered; 1 known defect (the cookie is created) | Unlocking an account (not possible on this site) |
| Checkout step order | An order is placed without required steps or items | High | `access-control/checkout-step-skipping.spec.js`: overview without customer details; confirmation without an order<br>`checkout/empty-cart.spec.js`: cart empty from the start; every product removed before checkout | 4 known defects | — |
| Cart privacy | One customer sees another customer's cart | High | `access-control/cart-after-logout.spec.js`: same user gets their cart back; a different user must not see it | Covered; 1 known defect (the cart leaks) | Carts across devices (no backend to sync them) |
| Purchase flow | A product can't be bought from start to finish | High | `checkout/purchase-flow.spec.js`: one test per product (6); guard test that the product list matches the live shop | Covered | Quantities, payment methods, shipping options (fixed or fake on this site) |
| Checkout validation | An order goes through with missing customer details | Medium | `checkout/form-validation.spec.js`: missing first name, last name, postal code (exact message each); all fields empty | Covered | Field formats, e.g. what counts as a valid postal code |
| Prices and totals | The customer is charged something different from what was shown | High | `checkout/totals.spec.js`: each price matches on products page, cart and summary; subtotal = sum of prices and total = subtotal + tax, each for carts of 1, 2 and all 6 products | Covered | Whether the tax rate is correct (unknown, so tax is read from the page); currencies and locales |
| Browsing and sorting | Products are listed or sorted wrongly | Medium | `inventory/sorting.spec.js`: one test per sort option (name A to Z, Z to A, price low to high, high to low), each starting from the opposite order; no product lost and every price stays with its product | Covered | Product detail page content; product images (visual) |
| Accessibility | Customers using assistive technology can't shop | Medium | `accessibility/a11y.spec.js`: WCAG 2.1 and 2.2 AA scan of the login, products, cart, checkout step one and confirmation pages | Covered | Manual screen-reader testing (automated scans find only part of the problems) |
| Slow and faulty accounts | The shop breaks under slow responses or known faults | Medium | `resilience/slow-account.spec.js`: full purchase with the slow account, with longer limits in that file only<br>`resilience/problem-user.spec.js`: one test per fault of the faulty account (images, sorting, add to cart, remove, product links, customer form) | Covered; 6 deliberate faults (expected failures, not defects) | `visual_user` (see visual appearance) |
| Cross-browser behaviour | Something works in one browser engine but not another | Medium | Every test above, on all three engines | Covered | Branded browsers (Chrome, Edge, real Safari); mobile viewports |
| Visual appearance | The layout or styling is broken | Low | — | Excluded | Screenshot comparison, `visual_user` |
| Performance and load | The shop is slow or falls over under load | — | — | Excluded | All load testing (shared public site we don't own) |
| Security beyond access control | Injection, cross-site scripting and similar attacks | — | — | Excluded | All attack testing (no permission to attack the site) |
