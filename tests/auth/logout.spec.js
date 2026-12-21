import { test, expect } from '../../fixtures/test.js';

test.describe('Logout', () => {
  test('logout returns to the login page', async ({ authFlow, loginPage }) => {
    await authFlow.loginAndWaitForInventory('standard');

    await authFlow.logout();

    await expect(loginPage.page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.loginButton).toBeVisible();
  });
});
