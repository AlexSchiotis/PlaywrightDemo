import { test, expect } from '../../fixtures/test.js';
import { products } from '../../data/testData.js';

test.describe('Skipping checkout steps', () => {
  test.beforeEach(async ({ authFlow, inventoryPage }) => {
    await authFlow.openInventoryLoggedIn();
    await inventoryPage.addToCart(products.backpack);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');
  });

  // Known defect (#TBD): the overview opens without customer info, and Finish completes the order.
  test.fail(
    'opening the overview without customer info sends the user back to step one',
    { annotation: { type: 'issue', description: '#TBD: checkout overview reachable without customer info' } },
    async ({ checkoutOverviewPage, checkoutInfoPage }) => {
      await checkoutOverviewPage.open();

      await expect(checkoutInfoPage.page).toHaveURL(/\/checkout-step-one\.html$/);
    },
  );

  // Known defect (#TBD): the confirmation shows although nothing was ordered (the cart is untouched).
  test.fail(
    'opening the confirmation page without finishing shows no confirmation',
    { annotation: { type: 'issue', description: '#TBD: order confirmation reachable without an order' } },
    async ({ checkoutCompletePage }) => {
      await checkoutCompletePage.open();

      await expect(checkoutCompletePage.page).not.toHaveURL(/\/checkout-complete\.html$/);
      await expect(checkoutCompletePage.completeHeader).toBeHidden();
    },
  );
});
