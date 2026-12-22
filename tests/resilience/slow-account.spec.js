import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { allProducts, products, customer, messages, sortOptions } from '../../data/testData.js';

// performance_glitch_user freezes the page for about 5 seconds when logging in, sorting and
// going back home after an order; a click can take over 8 seconds on Firefox. These limits
// apply to this file only, so a slow page anywhere else still fails.
const slowLimit = 20_000;

test.use({ storageState: loggedOutState, actionTimeout: slowLimit, navigationTimeout: slowLimit });

test.describe('Slow account (performance_glitch_user)', { tag: '@regression' }, () => {
  test('a purchase completes despite the delays', async ({
    authFlow,
    inventoryPage,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    test.slow();

    await test.step('log in (delayed)', async () => {
      await authFlow.loginAs('performanceGlitch');
      await expect(inventoryPage.items).toHaveCount(allProducts.length, { timeout: slowLimit });
    });

    await test.step('sort by price, high to low (delayed)', async () => {
      const prices = await inventoryPage.getItemPrices();

      await inventoryPage.sortBy(sortOptions.priceDesc);

      await expect
        .poll(() => inventoryPage.getItemPrices(), { timeout: slowLimit })
        .toEqual(prices.toSorted((a, b) => b - a));
    });

    await test.step('add a product and check out', async () => {
      await inventoryPage.addToCart(products.backpack);
      await expect(inventoryPage.header.cartBadge).toHaveText('1');
      await inventoryPage.header.openCart();
      await expect(cartPage.itemNames).toHaveText([products.backpack]);
      await cartPage.checkout();
      await checkoutInfoPage.fillCustomerInfo(customer);
      await checkoutInfoPage.continue();
      await expect(checkoutOverviewPage.itemNames).toHaveText([products.backpack]);
    });

    await test.step('finish and see the confirmation', async () => {
      await checkoutOverviewPage.finish();
      await expect(checkoutCompletePage.completeHeader).toHaveText(messages.orderComplete);
    });

    await test.step('go back to the products page (delayed)', async () => {
      await checkoutCompletePage.backHome();
      await expect(inventoryPage.items).toHaveCount(allProducts.length, { timeout: slowLimit });
      await expect(inventoryPage.header.cartBadge).toHaveCount(0);
    });
  });
});
