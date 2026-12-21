import { test, expect } from '../../fixtures/test.js';
import { products } from '../../data/testData.js';

// saucedemo keeps the cart in the browser's localStorage, not per user,
// and logging out does not clear it.
test.describe('Cart after logout', () => {
  test.beforeEach(async ({ authFlow, inventoryPage }) => {
    await authFlow.openInventoryLoggedIn();
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.addToCart(products.onesie);
    await expect(inventoryPage.header.cartBadge).toHaveText('2');

    await authFlow.logout();
  });

  // Current behaviour, and a reasonable one: the same user gets their cart
  // back after logging in again.
  test('the same user gets their cart back after logging in again', async ({ authFlow, inventoryPage, cartPage }) => {
    await authFlow.loginAndWaitForInventory('standard');

    await expect(inventoryPage.header.cartBadge).toHaveText('2');
    await inventoryPage.header.openCart();
    await expect(cartPage.itemNames).toHaveText([products.backpack, products.onesie]);
  });

  // KNOWN DEFECT, see issue #TBD.
  // Today the next user on the same browser sees the previous user's cart.
  test.fail(
    "a different user does not see the previous user's cart",
    { annotation: { type: 'issue', description: "#TBD: cart leaks to the next user after logout" } },
    async ({ authFlow, inventoryPage, cartPage }) => {
      await authFlow.loginAndWaitForInventory('visual');
      await inventoryPage.header.openCart();

      // Anchor first: a check that something is absent passes straight away
      // if the page hasn't been drawn yet. Wait for the cart page itself,
      // then check it is empty.
      await expect(cartPage.container).toBeVisible();
      await expect(cartPage.items).toHaveCount(0);
    },
  );
});
