import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { messages, protectedPages } from '../../data/testData.js';

test.use({ storageState: loggedOutState });

test.describe('Locked-out account', { tag: '@regression' }, () => {
  test.beforeEach(async ({ authFlow, loginPage }) => {
    await authFlow.loginAs('lockedOut');
    await expect(loginPage.errorMessage).toBeVisible();
  });

  test('sees the exact locked-out message and stays on the login page', async ({ loginPage }) => {
    await expect(loginPage.errorMessage).toHaveText(messages.lockedOut);
    await expect(loginPage.page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.loginButton).toBeVisible();
  });

  for (const { name, url, path } of protectedPages) {
    test(`is refused the ${name} page`, async ({ loginPage, page }) => {
      await page.goto(url, { waitUntil: 'domcontentloaded' });

      await expect(page).toHaveURL(/saucedemo\.com\/$/);
      await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn(path));
    });
  }

  // Known defect (#6): the refused login still sets session-username=locked_out_user.
  test.fail(
    'refused login does not create a session cookie',
    { annotation: { type: 'issue', description: 'https://github.com/AlexSchiotis/qa-automation-playwright/issues/6' } },
    async ({ authFlow }) => {
      expect(await authFlow.getSessionCookie()).toBeUndefined();
    },
  );
});
