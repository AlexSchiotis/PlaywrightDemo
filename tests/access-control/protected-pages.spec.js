import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { messages, protectedPages } from '../../data/testData.js';

test.use({ storageState: loggedOutState });

test.describe('Protected pages without login', () => {
  for (const { name, url, path } of protectedPages) {
    test(`${name} page redirects to login`, async ({ page, loginPage }) => {
      await page.goto(url);

      await expect(page).toHaveURL(/saucedemo\.com\/$/);
      await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn(path));
    });
  }
});
