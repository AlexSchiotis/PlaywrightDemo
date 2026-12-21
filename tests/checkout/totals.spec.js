import { test, expect } from '../../fixtures/test.js';
import { products, allProducts, customer } from '../../data/testData.js';

// Different amounts round the tax differently, so check more than one cart.
const carts = [
  { name: '1 product', items: [products.onesie] },
  { name: '2 products', items: [products.backpack, products.bikeLight] },
  { name: 'every product', items: allProducts },
];

test.describe('Checkout totals', { tag: '@regression' }, () => {
  test.beforeEach(async ({ authFlow }) => {
    await authFlow.openInventoryLoggedIn();
  });

  test('each price is the same in the inventory, the cart and the summary', async ({
    inventoryPage,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
  }) => {
    const inventoryPrices = {};

    await test.step('read prices on the products page', async () => {
      for (const name of allProducts) {
        inventoryPrices[name] = await inventoryPage.getPrice(name);
        await inventoryPage.addToCart(name);
      }
    });

    // Soft assertions so one run reports every mismatched price, not just the first.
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

      // toBeCloseTo(x, 2) compares to the cent without tripping on floating-point noise.
      test('subtotal equals the sum of item prices', async ({ checkoutOverviewPage }) => {
        const prices = await checkoutOverviewPage.getItemPrices();
        const sum = prices.reduce((total, price) => total + price, 0);

        expect(await checkoutOverviewPage.getSubtotal()).toBeCloseTo(sum, 2);
      });

      test('total equals subtotal plus tax', async ({ checkoutOverviewPage }) => {
        const subtotal = await checkoutOverviewPage.getSubtotal();
        const tax = await checkoutOverviewPage.getTax();

        // A tax of 0 would make the total check pass without proving anything.
        expect(tax, 'tax read from the page').toBeGreaterThan(0);
        expect(await checkoutOverviewPage.getTotal()).toBeCloseTo(subtotal + tax, 2);
      });
    });
  }
});
