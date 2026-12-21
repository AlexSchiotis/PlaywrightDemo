import { test, expect } from '../../fixtures/test.js';
import { products, customer, messages } from '../../data/testData.js';

const missingFieldCases = [
  { field: 'firstName', label: 'first name', message: messages.firstNameRequired },
  { field: 'lastName', label: 'last name', message: messages.lastNameRequired },
  { field: 'postalCode', label: 'postal code', message: messages.postalCodeRequired },
];

test.describe('Checkout form validation', { tag: '@regression' }, () => {
  test.beforeEach(async ({ authFlow, inventoryPage, cartPage, checkoutInfoPage }) => {
    await authFlow.openInventoryLoggedIn();
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.header.openCart();
    await cartPage.checkout();
    await expect(checkoutInfoPage.page).toHaveURL(/\/checkout-step-one\.html$/);
  });

  for (const { field, label, message } of missingFieldCases) {
    test(`missing ${label} shows "${message}"`, async ({ checkoutInfoPage }) => {
      await checkoutInfoPage.fillCustomerInfo({ ...customer, [field]: '' });
      await checkoutInfoPage.continue();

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
