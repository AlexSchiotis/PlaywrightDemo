import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { messages } from '../../data/testData.js';

test.use({ storageState: loggedOutState });

test.describe('Login', () => {
  test('standard user lands on the products page', { tag: '@smoke' }, async ({ authFlow, inventoryPage }) => {
    await authFlow.loginAs('standard');

    await expect(inventoryPage.page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.header.title).toHaveText('Products');
  });

  test('locked out user sees an error and stays on the login page', { tag: '@regression' }, async ({ authFlow, loginPage }) => {
    await authFlow.loginAs('lockedOut');

    await expect(loginPage.errorMessage).toHaveText(messages.lockedOut);
    await expect(loginPage.loginButton).toBeVisible();
  });
});
