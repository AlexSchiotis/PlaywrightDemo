import { test, expect } from '../../fixtures/test.js';
import { allProducts, customer, messages } from '../../data/testData.js';

test.describe('Purchase flow', () => {
  // Guard for the loop below: the loop can only use a list written in
  // testData.js, so this checks that list against the real shop.
  test('product list in testData matches the live inventory', async ({ authFlow, inventoryPage }) => {
    await authFlow.openInventoryLoggedIn();

    const liveNames = await inventoryPage.getItemNames();

    expect(
      [...liveNames].sort(),
      'allProducts in data/testData.js is out of date with the shop',
    ).toEqual([...allProducts].sort());
  });

  // One test per product, each with its own name in the report.
  for (const product of allProducts) {
    test(`purchase: ${product}`, async ({
      authFlow,
      inventoryPage,
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
      checkoutCompletePage,
    }) => {
      await test.step('open the products page (saved session)', async () => {
        await authFlow.openInventoryLoggedIn();
      });

      await test.step('add the product to the cart', async () => {
        await inventoryPage.addToCart(product);
        await expect(inventoryPage.header.cartBadge).toHaveText('1');
      });

      await test.step('cart contains only that product', async () => {
        await inventoryPage.header.openCart();
        await expect(cartPage.itemNames).toHaveText([product]);
      });

      await test.step('fill in customer info', async () => {
        await cartPage.checkout();
        await checkoutInfoPage.fillCustomerInfo(customer);
        await checkoutInfoPage.continue();
      });

      await test.step('summary contains only that product', async () => {
        await expect(checkoutOverviewPage.itemNames).toHaveText([product]);
      });

      await test.step('finish and see the confirmation', async () => {
        await checkoutOverviewPage.finish();
        await expect(checkoutCompletePage.page).toHaveURL(/\/checkout-complete\.html$/);
        await expect(checkoutCompletePage.completeHeader).toHaveText(messages.orderComplete);
        await expect(checkoutCompletePage.header.cartBadge).toHaveCount(0);
      });
    });
  }
});
