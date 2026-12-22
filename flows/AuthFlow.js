import { expect } from '@playwright/test';
import { users, password, sessionCookieName } from '../data/testData.js';

function usernameFor(userKey) {
  const username = users[userKey];
  if (!username) {
    throw new Error(`Unknown user "${userKey}". Known users: ${Object.keys(users).join(', ')}`);
  }
  return username;
}

export class AuthFlow {
  constructor(loginPage, inventoryPage) {
    this.loginPage = loginPage;
    this.inventoryPage = inventoryPage;
  }

  async loginAs(userKey) {
    await this.loginPage.open();
    await this.loginPage.login(usernameFor(userKey), password);
  }

  async loginAndWaitForInventory(userKey) {
    await this.loginAs(userKey);
    await this.inventoryPage.page.waitForURL(`**${this.inventoryPage.path}`);
  }

  // The site redirects to login from JS after the page loads, so check the title, not the URL.
  async openInventoryLoggedIn() {
    await this.inventoryPage.open();
    await expect(
      this.inventoryPage.header.title,
      'Not logged in: the saved session from the setup project is missing or expired',
    ).toHaveText('Products');
  }

  // Writes the session cookie by hand, skipping the login form and the password.
  async forgeSessionCookie(userKey) {
    await this.loginPage.open();
    await this.loginPage.page
      .context()
      .addCookies([{ name: sessionCookieName, value: usernameFor(userKey), url: this.loginPage.page.url() }]);
  }

  async getSessionCookie() {
    const cookies = await this.loginPage.page.context().cookies();
    return cookies.find((c) => c.name === sessionCookieName);
  }

  // Waiting for the login page stops a following goBack() from racing the logout (seen on WebKit).
  async logout() {
    await this.inventoryPage.header.logout();
    await expect(this.loginPage.loginButton).toBeVisible();
  }
}
