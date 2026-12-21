import { test, expect } from '../../fixtures/test.js';
import { products, customer, messages } from '../../data/testData.js';

/**
 * One case per required field: that field is left empty, the other two are
 * filled in, and the exact error for that field must appear.
 */
const missingFieldCases = [
  { field: 'firstName', label: 'first name', message: messages.firstNameRequired },
  { field: 'lastName', label: 'last name', message: messages.lastNameRequired },
  { field: 'postalCode', label: 'postal code', message: messages.postalCodeRequired },
];

test.describe('Checkout form validation', () => {
  // Every test starts on the empty checkout form with one product in the cart.
  test.beforeEach(async ({ authFlow, inventoryPage, cartPage, checkoutInfoPage }) => {
    await authFlow.loginAndWaitForInventory('standard');
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.header.openCart();
    await cartPage.checkout();
    await expect(checkoutInfoPage.page).toHaveURL(/\/checkout-step-one\.html$/);
  });

  for (const { field, label, message } of missingFieldCases) {
    test(`missing ${label} shows "${message}"`, async ({ checkoutInfoPage }) => {
      await checkoutInfoPage.fillCustomerInfo({ ...customer, [field]: '' });
      await checkoutInfoPage.continue();

      // toHaveText with a string matches the whole text, not just part of it.
      await expect(checkoutInfoPage.errorMessage).toHaveText(message);
      await expect(checkoutInfoPage.page).toHaveURL(/\/checkout-step-one\.html$/);
    });
  }

  test('all fields empty reports the first name first', async ({ checkoutInfoPage }) => {
    await checkoutInfoPage.continue();

    await expect(checkoutInfoPage.errorMessage).toHaveText(messages.firstNameRequired);
    await expect(checkoutInfoPage.page).toHaveURL(/\/checkout-step-one\.html$/);
  });
});
