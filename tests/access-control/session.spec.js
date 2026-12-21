import { test, expect } from '../../fixtures/test.js';
import { messages, sessionCookieName } from '../../data/testData.js';

test.describe('Session', { tag: '@regression' }, () => {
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
