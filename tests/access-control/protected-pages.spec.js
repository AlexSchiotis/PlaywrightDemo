import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { messages, protectedPages } from '../../data/testData.js';

// Checks what a visitor who is not logged in can reach, so no saved session.
test.use({ storageState: loggedOutState });

// One test per protected page, generated from the list in data/testData.js.
// Adding a page to that list adds a test here.
test.describe('Protected pages without login', () => {
  for (const { name, url, path } of protectedPages) {
    test(`${name} page redirects to login`, async ({ page, loginPage }) => {
      await page.goto(url);

      await expect(page).toHaveURL(/saucedemo\.com\/$/);
      await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn(path));
    });
  }
});
