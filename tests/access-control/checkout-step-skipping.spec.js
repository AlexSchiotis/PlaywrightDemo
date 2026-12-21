import { test, expect } from '../../fixtures/test.js';
import { products } from '../../data/testData.js';

// A logged-in user with one product in the cart tries to jump past a
// checkout step by typing the next step's URL. Each test describes the
// CORRECT behaviour. saucedemo allows both skips today, so they are marked
// test.fail(): the run stays green while the defect exists, and turns red
// once it is fixed, as a reminder to remove the marker.
test.describe('Skipping checkout steps', () => {
  test.beforeEach(async ({ authFlow, inventoryPage }) => {
    await authFlow.openInventoryLoggedIn();
    await inventoryPage.addToCart(products.backpack);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');
  });

  // KNOWN DEFECT, see issue #TBD.
  // Today the overview opens with no customer info, and Finish completes
  // the order.
  test.fail(
    'opening the overview without customer info sends the user back to step one',
    { annotation: { type: 'issue', description: '#TBD: checkout overview reachable without customer info' } },
    async ({ checkoutOverviewPage, checkoutInfoPage }) => {
      await checkoutOverviewPage.open();

      await expect(checkoutInfoPage.page).toHaveURL(/\/checkout-step-one\.html$/);
    },
  );

  // KNOWN DEFECT, see issue #TBD.
  // Today the page shows "Thank you for your order!" even though nothing
  // was ordered: the cart still holds the product.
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
