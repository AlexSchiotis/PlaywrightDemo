import { test, expect } from '../../fixtures/test.js';
import { messages, sessionCookieName } from '../../data/testData.js';

// These tests start from the saved session and test what happens to it.
// Each test gets its own copy, so logging out or deleting cookies in one
// test never affects another. Locked-out users: see locked-out.spec.js.
test.describe('Session', () => {
  test('saved session contains the session cookie', async ({ authFlow }) => {
    expect(await authFlow.getSessionCookie()).toBeDefined();
  });

  test('back button after logout does not show the products page', async ({ authFlow, loginPage, page }) => {
    await authFlow.openInventoryLoggedIn();
    await authFlow.logout();

    await page.goBack();

    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn('/inventory.html'));
  });

  test('logout removes the session cookie', async ({ authFlow }) => {
    await authFlow.openInventoryLoggedIn();

    await authFlow.logout();

    expect(await authFlow.getSessionCookie()).toBeUndefined();
  });

  test('deleting the session cookie logs the user out', async ({ authFlow, inventoryPage, loginPage, page }) => {
    await authFlow.openInventoryLoggedIn();

    await page.context().clearCookies({ name: sessionCookieName });
    await inventoryPage.page.reload();

    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn('/inventory.html'));
  });
});
