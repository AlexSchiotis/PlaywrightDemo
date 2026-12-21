import { getUser } from '../config/credentials.js';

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

  async logout() {
    await this.inventoryPage.header.logout();
  }
}
