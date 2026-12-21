import { test, expect } from '../../fixtures/test.js';

test.describe('Logout', { tag: '@smoke' }, () => {
  test('logout returns to the login page', async ({ authFlow, loginPage }) => {
    await authFlow.openInventoryLoggedIn();

    await authFlow.logout();

    await expect(loginPage.page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.loginButton).toBeVisible();
  });
});
