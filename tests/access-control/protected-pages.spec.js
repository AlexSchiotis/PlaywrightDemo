import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { messages, protectedPages } from '../../data/testData.js';

test.use({ storageState: loggedOutState });

test.describe('Protected pages without login', () => {
  for (const { name, url, path } of protectedPages) {
    // One page is enough for smoke; the others go through the same redirect.
    const tag = name === 'products' ? '@smoke' : '@regression';

    test(`${name} page redirects to login`, { tag }, async ({ page, loginPage }) => {
      await page.goto(url, { waitUntil: 'domcontentloaded' });

      await expect(page).toHaveURL(/saucedemo\.com\/$/);
      await expect(loginPage.errorMessage).toHaveText(messages.notLoggedIn(path));
    });
  }
});
