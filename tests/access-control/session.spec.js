import { test, expect } from '../../fixtures/test.js';
import { messages, sessionCookieName } from '../../data/testData.js';

test.describe('Session', () => {
  test('back button after logout does not show the products page', async ({ authFlow, loginPage, page }) => {
    await authFlow.loginAndWaitForInventory('standard');
    await authFlow.logout();

    await page.goBack();

    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn('/inventory.html'));
  });

  test('logout removes the session cookie', async ({ authFlow, page }) => {
    await authFlow.loginAndWaitForInventory('standard');
    const cookieNames = async () => (await page.context().cookies()).map((c) => c.name);
    expect(await cookieNames()).toContain(sessionCookieName);

    await authFlow.logout();

    expect(await cookieNames()).not.toContain(sessionCookieName);
  });

  test('deleting the session cookie logs the user out', async ({ authFlow, inventoryPage, loginPage, page }) => {
    await authFlow.loginAndWaitForInventory('standard');

    await page.context().clearCookies({ name: sessionCookieName });
    await inventoryPage.page.reload();

    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn('/inventory.html'));
  });

  test('locked out user cannot reach the products page', async ({ authFlow, inventoryPage, loginPage, page }) => {
    await authFlow.loginAs('lockedOut');
    await expect(loginPage.errorMessage).toHaveText(messages.lockedOut);

    await inventoryPage.open();

    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn('/inventory.html'));
  });
});
