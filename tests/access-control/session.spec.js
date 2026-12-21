import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { messages, sessionCookieName } from '../../data/testData.js';

// Most tests here start from the saved session and test what happens to it.
// Each test gets its own copy, so logging out or deleting cookies in one
// test never affects another.
test.describe('Session', () => {
  test('saved session contains the session cookie', async ({ page }) => {
    const cookieNames = (await page.context().cookies()).map((c) => c.name);

    expect(cookieNames).toContain(sessionCookieName);
  });

  test('back button after logout does not show the products page', async ({ authFlow, loginPage, page }) => {
    await authFlow.openInventoryLoggedIn();
    await authFlow.logout();

    await page.goBack();

    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn('/inventory.html'));
  });

  test('logout removes the session cookie', async ({ authFlow, page }) => {
    await authFlow.openInventoryLoggedIn();

    await authFlow.logout();

    const cookieNames = (await page.context().cookies()).map((c) => c.name);
    expect(cookieNames).not.toContain(sessionCookieName);
  });

  test('deleting the session cookie logs the user out', async ({ authFlow, inventoryPage, loginPage, page }) => {
    await authFlow.openInventoryLoggedIn();

    await page.context().clearCookies({ name: sessionCookieName });
    await inventoryPage.page.reload();

    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn('/inventory.html'));
  });

  test.describe('locked out user', () => {
    // Logs in through the real form, so starts logged out.
    test.use({ storageState: loggedOutState });

    test('cannot reach the products page', async ({ authFlow, inventoryPage, loginPage, page }) => {
      await authFlow.loginAs('lockedOut');
      await expect(loginPage.errorMessage).toHaveText(messages.lockedOut);

      await inventoryPage.open();

      await expect(page).toHaveURL(/saucedemo\.com\/$/);
      await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn('/inventory.html'));
    });
  });
});
