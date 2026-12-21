import { test, expect } from '../../fixtures/test.js';
import { products, customer } from '../../data/testData.js';

const issue = { type: 'issue', description: 'https://github.com/AlexSchiotis/qa-automation-playwright/issues/1' };

// Known defect (#1): checkout never checks that the cart has items, so an empty order goes through.
test.describe('Empty cart checkout', { tag: '@regression' }, () => {
  test.beforeEach(async ({ authFlow }) => {
    await authFlow.openInventoryLoggedIn();
  });

  test.fail(
    'an order cannot be completed when the cart is empty from the start',
    { annotation: issue },
    async ({ inventoryPage, cartPage, checkoutFlow, checkoutCompletePage }) => {
      await inventoryPage.header.openCart();
      await expect(cartPage.container).toBeVisible();
      await expect(cartPage.items).toHaveCount(0);

      await checkoutFlow.attemptCheckout(customer);

      await expect(checkoutCompletePage.page).not.toHaveURL(/\/checkout-complete\.html$/);
      await expect(checkoutCompletePage.completeHeader).toBeHidden();
    },
  );

  test.fail(
    'an order cannot be completed after every product is removed',
    { annotation: issue },
    async ({ inventoryPage, cartPage, checkoutFlow, checkoutCompletePage }) => {
      await checkoutFlow.addProductsToCart([products.backpack, products.onesie]);
      await inventoryPage.header.openCart();
      await expect(cartPage.items).toHaveCount(2);

      await cartPage.removeItem(products.backpack);
      await cartPage.removeItem(products.onesie);
      await expect(cartPage.items).toHaveCount(0);
      await expect(cartPage.header.cartBadge).toHaveCount(0);

      await checkoutFlow.attemptCheckout(customer);

      await expect(checkoutCompletePage.page).not.toHaveURL(/\/checkout-complete\.html$/);
      await expect(checkoutCompletePage.completeHeader).toBeHidden();
    },
  );
});
