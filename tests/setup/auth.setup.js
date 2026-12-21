import { test as setup, expect } from '../../fixtures/test.js';
import { authenticatedUsers, storageStatePath } from '../../config/auth.js';

// Runs once per test run, before the browser projects (they list
// `dependencies: ['setup']` in playwright.config.ts). Logs in through the
// real form and saves the session for the other tests to start from.
//
// saucedemo's session cookie expires 10 minutes after login, so the saved
// files are only good for the run that created them. That is fine: setup
// runs again at the start of every run.
for (const userKey of authenticatedUsers) {
  setup(`log in as ${userKey}`, async ({ authFlow, inventoryPage, page }) => {
    await authFlow.loginAndWaitForInventory(userKey);
    await expect(inventoryPage.header.title).toHaveText('Products');

    await page.context().storageState({ path: storageStatePath(userKey) });
  });
}
