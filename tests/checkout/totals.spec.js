import { test, expect } from '../../fixtures/test.js';
import { products, allProducts, customer } from '../../data/testData.js';

/**
 * Cart contents the subtotal and total checks run against. Different
 * amounts give different tax rounding, so one cart is not enough.
 */
const carts = [
  { name: '1 product', items: [products.onesie] },
  { name: '2 products', items: [products.backpack, products.bikeLight] },
  { name: 'every product', items: allProducts },
];

// Money is compared with toBeCloseTo(expected, 2): equal to the cent,
// without failing on floating-point noise such as 0.1 + 0.2 = 0.30000000000000004.

test.describe('Checkout totals', () => {
  test.beforeEach(async ({ authFlow }) => {
    await authFlow.loginAndWaitForInventory('standard');
  });

  test('each price is the same in the inventory, the cart and the summary', async ({
    inventoryPage,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
  }) => {
    /** @type {Record<string, number>} */
    const inventoryPrices = {};

    await test.step('read prices on the products page', async () => {
      for (const name of allProducts) {
        inventoryPrices[name] = await inventoryPage.getPrice(name);
        await inventoryPage.addToCart(name);
      }
    });

    // expect.soft keeps going after a mismatch, so one run lists every
    // product whose price differs instead of stopping at the first.
    await test.step('compare with the cart', async () => {
      await inventoryPage.header.openCart();
      await expect(cartPage.items).toHaveCount(allProducts.length);
      for (const name of allProducts) {
        expect.soft(await cartPage.getPrice(name), `${name} price in cart`).toBe(inventoryPrices[name]);
      }
    });

    await test.step('compare with the checkout summary', async () => {
      await cartPage.checkout();
      await checkoutInfoPage.fillCustomerInfo(customer);
      await checkoutInfoPage.continue();
      await expect(checkoutOverviewPage.items).toHaveCount(allProducts.length);
      for (const name of allProducts) {
        expect
          .soft(await checkoutOverviewPage.getPrice(name), `${name} price in summary`)
          .toBe(inventoryPrices[name]);
      }
    });
  });

  for (const { name, items } of carts) {
    test.describe(`cart with ${name}`, () => {
      test.beforeEach(async ({ checkoutFlow, checkoutOverviewPage }) => {
        await checkoutFlow.goToOverview(items, customer);
        await expect(checkoutOverviewPage.items).toHaveCount(items.length);
      });

      test('subtotal equals the sum of item prices', async ({ checkoutOverviewPage }) => {
        const prices = await checkoutOverviewPage.getItemPrices();
        const sum = prices.reduce((total, price) => total + price, 0);

        expect(await checkoutOverviewPage.getSubtotal()).toBeCloseTo(sum, 2);
      });

      test('total equals subtotal plus tax', async ({ checkoutOverviewPage }) => {
        const subtotal = await checkoutOverviewPage.getSubtotal();
        const tax = await checkoutOverviewPage.getTax();

        // The tax is read from the page, never computed from a rate. This
        // only checks it was read: a 0 here would make the total check pass
        // without testing anything.
        expect(tax, 'tax read from the page').toBeGreaterThan(0);
        expect(await checkoutOverviewPage.getTotal()).toBeCloseTo(subtotal + tax, 2);
      });
    });
  }
});
