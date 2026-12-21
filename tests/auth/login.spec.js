import { test, expect } from '../../fixtures/test.js';
import { messages } from '../../data/testData.js';

// Example spec showing the pattern: flows and page methods do the work,
// the test does the assertions.
test.describe('Login', () => {
  test('standard user lands on the products page', async ({ authFlow, inventoryPage }) => {
    await authFlow.loginAs('standard');

    await expect(inventoryPage.page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.header.title).toHaveText('Products');
  });

  test('locked out user sees an error and stays on the login page', async ({ authFlow, loginPage }) => {
    await authFlow.loginAs('lockedOut');

    await expect(loginPage.errorMessage).toHaveText(messages.lockedOut);
    await expect(loginPage.loginButton).toBeVisible();
  });
});
