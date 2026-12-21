import { test as base, expect } from '@playwright/test';
import {
  LoginPage,
  InventoryPage,
  CartPage,
  CheckoutInfoPage,
  CheckoutOverviewPage,
  CheckoutCompletePage,
} from '../pages/index.js';
import { AuthFlow } from '../flows/AuthFlow.js';
import { CheckoutFlow } from '../flows/CheckoutFlow.js';

/**
 * Playwright's test function, extended so each test can ask for page
 * objects and flows by name:
 *
 *   test('...', async ({ authFlow, inventoryPage }) => { ... });
 *
 * Each one is created fresh for every test, and only if the test uses it.
 * Import { test, expect } from this file in every spec instead of from
 * '@playwright/test'.
 */
export const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutInfoPage: async ({ page }, use) => {
    await use(new CheckoutInfoPage(page));
  },
  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },
  checkoutCompletePage: async ({ page }, use) => {
    await use(new CheckoutCompletePage(page));
  },

  authFlow: async ({ loginPage, inventoryPage }, use) => {
    await use(new AuthFlow(loginPage, inventoryPage));
  },
  checkoutFlow: async ({ inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }, use) => {
    await use(new CheckoutFlow({ inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }));
  },
});

export { expect };
