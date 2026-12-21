import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { messages } from '../../data/testData.js';

// These tests use the login form, so they start logged out.
test.use({ storageState: loggedOutState });

// These tests type values into the form directly on purpose: what is being
// tested is the form's validation, not logging in as a particular user.
test.describe('Login errors', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('empty username shows an error', async ({ loginPage }) => {
    await loginPage.login('', '');

    await expect(loginPage.errorMessage).toHaveText(messages.usernameRequired);
  });

  test('empty password shows an error', async ({ loginPage }) => {
    await loginPage.login('standard_user', '');

    await expect(loginPage.errorMessage).toHaveText(messages.passwordRequired);
  });

  test('wrong password shows an error', async ({ loginPage }) => {
    await loginPage.login('standard_user', 'wrong_password');

    await expect(loginPage.errorMessage).toHaveText(messages.wrongCredentials);
  });

  test('unknown user shows an error', async ({ loginPage }) => {
    await loginPage.login('no_such_user', 'wrong_password');

    await expect(loginPage.errorMessage).toHaveText(messages.wrongCredentials);
  });
});
