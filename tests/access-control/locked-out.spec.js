import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { messages, protectedPages } from '../../data/testData.js';

// Logs in through the real form, so starts logged out.
test.use({ storageState: loggedOutState });

test.describe('Locked-out account', () => {
  test.beforeEach(async ({ authFlow, loginPage }) => {
    await authFlow.loginAs('lockedOut');
    await expect(loginPage.errorMessage).toBeVisible();
  });

  test('sees the exact locked-out message and stays on the login page', async ({ loginPage }) => {
    await expect(loginPage.errorMessage).toHaveText(messages.lockedOut);
    await expect(loginPage.page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.loginButton).toBeVisible();
  });

  // One test per protected page: after the refused login, none of them open.
  for (const { name, url, path } of protectedPages) {
    test(`is refused the ${name} page`, async ({ loginPage, page }) => {
      await page.goto(url);

      await expect(page).toHaveURL(/saucedemo\.com\/$/);
      await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn(path));
    });
  }

  // KNOWN DEFECT, see issue #TBD.
  // The refused login still sets session-username=locked_out_user. Access is
  // refused anyway, because the app checks the user separately, but a failed
  // login should leave no session behind.
  test.fail(
    'refused login does not create a session cookie',
    { annotation: { type: 'issue', description: '#TBD: refused login sets a session cookie' } },
    async ({ authFlow }) => {
      expect(await authFlow.getSessionCookie()).toBeUndefined();
    },
  );
});
