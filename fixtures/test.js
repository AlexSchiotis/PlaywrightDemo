import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {
  LoginPage,
  InventoryPage,
  InventoryItemPage,
  CartPage,
  CheckoutInfoPage,
  CheckoutOverviewPage,
  CheckoutCompletePage,
} from '../pages/index.js';
import { AuthFlow } from '../flows/AuthFlow.js';
import { CheckoutFlow } from '../flows/CheckoutFlow.js';

// WCAG 2.0, 2.1 and 2.2 at levels A and AA. Each version only tags the rules it added.
const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// Only what's needed to find and fix each violation; the full axe output is attached to the report.
const summarize = (violations) =>
  violations.map(({ id, impact, help, helpUrl, nodes }) => ({
    id,
    impact,
    help,
    helpUrl,
    selectors: nodes.map((node) => node.target.join(' ')),
  }));

export const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  inventoryItemPage: async ({ page }, use) => {
    await use(new InventoryItemPage(page));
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

  a11y: async ({ page }, use, testInfo) => {
    await use({
      async scan() {
        const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();

        await testInfo.attach('axe-results.json', {
          body: JSON.stringify(results, null, 2),
          contentType: 'application/json',
        });
        // Rules axe couldn't decide on (often colour contrast). Not failures, but worth a manual check.
        for (const { id, nodes } of results.incomplete) {
          testInfo.annotations.push({ type: 'needs review', description: `${id} (${nodes.length} elements)` });
        }

        return summarize(results.violations);
      },
    });
  },
});

export { expect };
