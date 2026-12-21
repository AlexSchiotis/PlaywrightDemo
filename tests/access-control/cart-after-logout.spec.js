import { test, expect } from '../../fixtures/test.js';
import { products } from '../../data/testData.js';

// The cart is kept in localStorage, not per user, and logout doesn't clear it.
test.describe('Cart after logout', { tag: '@regression' }, () => {
  test.beforeEach(async ({ authFlow, inventoryPage }) => {
    await authFlow.openInventoryLoggedIn();
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.addToCart(products.onesie);
    await expect(inventoryPage.header.cartBadge).toHaveText('2');

    await authFlow.logout();
  });

  test('the same user gets their cart back after logging in again', async ({ authFlow, inventoryPage, cartPage }) => {
    await authFlow.loginAndWaitForInventory('standard');

    await expect(inventoryPage.header.cartBadge).toHaveText('2');
    await inventoryPage.header.openCart();
    await expect(cartPage.itemNames).toHaveText([products.backpack, products.onesie]);
  });

  // Known defect (#4): the next user on the same browser sees the previous user's cart.
  test.fail(
    "a different user does not see the previous user's cart",
    { annotation: { type: 'issue', description: 'https://github.com/AlexSchiotis/qa-automation-playwright/issues/4' } },
    async ({ authFlow, inventoryPage, cartPage }) => {
      await authFlow.loginAndWaitForInventory('visual');
      await inventoryPage.header.openCart();

      // Wait for the cart page first, or the empty check can pass before anything has rendered.
      await expect(cartPage.container).toBeVisible();
      await expect(cartPage.items).toHaveCount(0);
    },
  );
});
