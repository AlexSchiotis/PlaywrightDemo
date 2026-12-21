import { test as setup, expect } from '../../fixtures/test.js';
import { authenticatedUsers, storageStatePath } from '../../config/auth.js';

// The session cookie expires 10 minutes after login, so this runs at the start of every run.
for (const userKey of authenticatedUsers) {
  setup(`log in as ${userKey}`, async ({ authFlow, inventoryPage, page }) => {
    await authFlow.loginAndWaitForInventory(userKey);
    await expect(inventoryPage.header.title).toHaveText('Products');

    await page.context().storageState({ path: storageStatePath(userKey) });
  });
}
