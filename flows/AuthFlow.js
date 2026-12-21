import { expect } from '@playwright/test';
import { getUser } from '../config/credentials.js';
import { sessionCookieName } from '../data/testData.js';

/**
 * Login and logout workflows. Tests refer to users by key ('standard',
 * 'lockedOut', ...) and never handle usernames or passwords directly.
 */
export class AuthFlow {
  /**
   * @param {import('../pages/LoginPage.js').LoginPage} loginPage
   * @param {import('../pages/InventoryPage.js').InventoryPage} inventoryPage
   */
  constructor(loginPage, inventoryPage) {
    this.loginPage = loginPage;
    this.inventoryPage = inventoryPage;
  }

  /**
   * Opens the login page and submits the credentials of the given user.
   * Does not check the result: tests assert what should happen next.
   * @param {import('../config/credentials.js').UserKey} userKey
   */
  async loginAs(userKey) {
    const { username, password } = getUser(userKey);
    await this.loginPage.open();
    await this.loginPage.login(username, password);
  }

  /** Logs in and waits until the products page has loaded. */
  async loginAndWaitForInventory(userKey) {
    await this.loginAs(userKey);
    await this.inventoryPage.page.waitForURL(`**${this.inventoryPage.path}`);
  }

  /**
   * For tests that start from a saved session (storage state): opens the
   * products page and checks the session worked.
   *
   * saucedemo redirects to the login page with JavaScript after the page
   * loads, so waiting for the URL is not enough. Instead this waits for the
   * "Products" title. If the saved session is missing or expired, the test
   * fails here with a clear message, instead of a confusing locator timeout
   * a few steps later.
   */
  async openInventoryLoggedIn() {
    await this.inventoryPage.open();
    await expect(
      this.inventoryPage.header.title,
      'Not logged in: the saved session from the setup project is missing or expired',
    ).toHaveText('Products');
  }

  /**
   * The session cookie saucedemo uses to remember who is logged in, or
   * undefined if there is none.
   * @returns {Promise<import('@playwright/test').Cookie | undefined>}
   */
  async getSessionCookie() {
    const cookies = await this.loginPage.page.context().cookies();
    return cookies.find((c) => c.name === sessionCookieName);
  }

  /**
   * Logs out through the menu and waits until the login page is showing,
   * which is where a real user is before doing anything else. Without
   * this wait, a test that presses back straight away can do it while the
   * logout is still being processed (seen on WebKit).
   */
  async logout() {
    await this.inventoryPage.header.logout();
    await expect(this.loginPage.loginButton).toBeVisible();
  }
}
