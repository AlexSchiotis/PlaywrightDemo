import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { allProducts, products, customer, messages } from '../../data/testData.js';

// Automated checks catch only part of WCAG. A pass here means no rule axe can test was broken.
test.describe('Accessibility (WCAG 2.1 and 2.2 AA)', { tag: ['@regression', '@a11y'] }, () => {
  test.describe('logged out', () => {
    test.use({ storageState: loggedOutState });

    test('login page', async ({ loginPage, a11y }) => {
      await loginPage.open();
      await expect(loginPage.loginButton).toBeVisible();

      expect(await a11y.scan(), 'WCAG violations on the login page').toEqual([]);
    });
  });

  test('products page', async ({ authFlow, inventoryPage, a11y }) => {
    await authFlow.openInventoryLoggedIn();
    await expect(inventoryPage.items).toHaveCount(allProducts.length);

    expect(await a11y.scan(), 'WCAG violations on the products page').toEqual([]);
  });

  test('cart page', async ({ authFlow, checkoutFlow, inventoryPage, cartPage, a11y }) => {
    await authFlow.openInventoryLoggedIn();
    await checkoutFlow.addProductsToCart([products.backpack]);
    await inventoryPage.header.openCart();
    await expect(cartPage.itemNames).toHaveText([products.backpack]);

    expect(await a11y.scan(), 'WCAG violations on the cart page').toEqual([]);
  });

  test('checkout step one', async ({ authFlow, checkoutFlow, inventoryPage, cartPage, checkoutInfoPage, a11y }) => {
    await authFlow.openInventoryLoggedIn();
    await checkoutFlow.addProductsToCart([products.backpack]);
    await inventoryPage.header.openCart();
    await cartPage.checkout();
    await expect(checkoutInfoPage.firstNameInput).toBeVisible();

    expect(await a11y.scan(), 'WCAG violations on checkout step one').toEqual([]);
  });

  test('order confirmation page', async ({ authFlow, checkoutFlow, checkoutCompletePage, a11y }) => {
    await authFlow.openInventoryLoggedIn();
    await checkoutFlow.completeOrder([products.backpack], customer);
    await expect(checkoutCompletePage.completeHeader).toHaveText(messages.orderComplete);

    expect(await a11y.scan(), 'WCAG violations on the order confirmation page').toEqual([]);
  });
});
