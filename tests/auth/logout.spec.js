import { test, expect } from '../../fixtures/test.js';

// Starts from the saved session: what is tested here is logging out,
// not logging in. Logging out only affects this test's browser context,
// never the saved session file other tests use.
test.describe('Logout', () => {
  test('logout returns to the login page', async ({ authFlow, loginPage }) => {
    await authFlow.openInventoryLoggedIn();

    await authFlow.logout();

    await expect(loginPage.page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.loginButton).toBeVisible();
  });
});
