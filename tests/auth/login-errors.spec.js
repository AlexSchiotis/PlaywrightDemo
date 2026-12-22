import { test, expect } from '../../fixtures/test.js';
import { loggedOutState } from '../../config/auth.js';
import { messages, users } from '../../data/testData.js';

test.use({ storageState: loggedOutState });

test.describe('Login errors', { tag: '@regression' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('empty username shows an error', async ({ loginPage }) => {
    await loginPage.login('', '');

    await expect(loginPage.errorMessage).toHaveText(messages.usernameRequired);
  });

  test('empty password shows an error', async ({ loginPage }) => {
    await loginPage.login(users.standard, '');

    await expect(loginPage.errorMessage).toHaveText(messages.passwordRequired);
  });

  test('wrong password shows an error', async ({ loginPage }) => {
    await loginPage.login(users.standard, 'wrong_password');

    await expect(loginPage.errorMessage).toHaveText(messages.wrongCredentials);
  });

  test('unknown user shows an error', async ({ loginPage }) => {
    await loginPage.login('no_such_user', 'wrong_password');

    await expect(loginPage.errorMessage).toHaveText(messages.wrongCredentials);
  });
});
