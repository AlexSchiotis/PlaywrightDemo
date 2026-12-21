import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { messages } from '../../data/testData.js';

test.use({ storageState: loggedOutState });

test.describe('Forged session cookie', () => {
  // Known defect (#TBD): the cookie alone is trusted, so no password is needed.
  test.fail(
    'a hand-made session cookie does not log the user in',
    { annotation: { type: 'issue', description: '#TBD: login bypass with a forged session cookie' } },
    async ({ authFlow, inventoryPage, loginPage, page }) => {
      await authFlow.forgeSessionCookie('standard');

      await inventoryPage.open();

      await expect(page).toHaveURL(/saucedemo\.com\/$/);
      await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn('/inventory.html'));
    },
  );
});
