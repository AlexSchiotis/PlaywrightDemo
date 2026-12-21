import { test, expect } from '../../fixtures/test.js';
import { products } from '../../data/testData.js';

test.describe('Skipping checkout steps', { tag: '@regression' }, () => {
  test.beforeEach(async ({ authFlow, inventoryPage }) => {
    await authFlow.openInventoryLoggedIn();
    await inventoryPage.addToCart(products.backpack);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');
  });

  // Known defect (#3): the overview opens without customer info, and Finish completes the order.
  test.fail(
    'opening the overview without customer info sends the user back to step one',
    { annotation: { type: 'issue', description: 'https://github.com/AlexSchiotis/qa-automation-playwright/issues/3' } },
    async ({ checkoutOverviewPage, checkoutInfoPage }) => {
      await checkoutOverviewPage.open();

      await expect(checkoutInfoPage.page).toHaveURL(/\/checkout-step-one\.html$/);
    },
  );

  // Known defect (#5): the confirmation shows although nothing was ordered (the cart is untouched).
  test.fail(
    'opening the confirmation page without finishing shows no confirmation',
    { annotation: { type: 'issue', description: 'https://github.com/AlexSchiotis/qa-automation-playwright/issues/5' } },
    async ({ checkoutCompletePage }) => {
      await checkoutCompletePage.open();

      await expect(checkoutCompletePage.page).not.toHaveURL(/\/checkout-complete\.html$/);
      await expect(checkoutCompletePage.completeHeader).toBeHidden();
    },
  );
});
