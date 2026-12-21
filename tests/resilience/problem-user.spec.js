import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { allProducts, products, customer, sortOptions } from '../../data/testData.js';

// problem_user is broken on purpose by Sauce Labs. Each test describes the correct behaviour and
// is expected to fail; if Sauce Labs changes the account, the test passes and the run goes red,
// so the list in the README can't go out of date.
const fault = { type: 'deliberate fault', description: 'problem_user is broken on purpose by Sauce Labs' };

test.use({ storageState: loggedOutState });

test.describe('Faulty account (problem_user)', { tag: '@regression' }, () => {
  test.beforeEach(async ({ authFlow, inventoryPage }) => {
    await authFlow.loginAs('problem');
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
  });

  test.fail('each product shows its own image', { annotation: fault }, async ({ inventoryPage }) => {
    await expect
      .poll(async () => new Set(await inventoryPage.getItemImageSources()).size)
      .toBe(allProducts.length);
  });

  test.fail('sorting by price reorders the products', { annotation: fault }, async ({ inventoryPage }) => {
    const prices = await inventoryPage.getItemPrices();

    await inventoryPage.sortBy(sortOptions.priceAsc);

    await expect.poll(() => inventoryPage.getItemPrices()).toEqual(prices.toSorted((a, b) => a - b));
  });

  test.fail('every product can be added to the cart', { annotation: fault }, async ({ inventoryPage }) => {
    for (const product of allProducts) {
      await inventoryPage.addToCart(product);
    }

    await expect(inventoryPage.header.cartBadge).toHaveText(String(allProducts.length));
  });

  test.fail('a product can be removed from the products page', { annotation: fault }, async ({ inventoryPage }) => {
    await inventoryPage.addToCart(products.backpack);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');

    await inventoryPage.removeFromCart(products.backpack);

    await expect(inventoryPage.header.cartBadge).toHaveCount(0);
  });

  test.fail('a product link opens that product', { annotation: fault }, async ({ inventoryPage, inventoryItemPage }) => {
    await inventoryPage.openItem(products.backpack);
    await expect(inventoryItemPage.backButton).toBeVisible();

    await expect(inventoryItemPage.itemName).toHaveText(products.backpack);
  });

  test.fail('the customer details form keeps the last name', { annotation: fault }, async ({
    checkoutFlow,
    inventoryPage,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
  }) => {
    await checkoutFlow.addProductsToCart([products.backpack]);
    await inventoryPage.header.openCart();
    await cartPage.checkout();

    await checkoutInfoPage.fillCustomerInfo(customer);
    await checkoutInfoPage.continue();

    await expect(checkoutOverviewPage.finishButton).toBeVisible();
  });
});
