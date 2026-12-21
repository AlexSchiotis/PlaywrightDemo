/**
 * Parent class for every page object. Holds the Playwright page and the
 * page's path relative to baseURL.
 */
export class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} path  path relative to baseURL, e.g. '/inventory.html'
   */
  constructor(page, path) {
    this.page = page;
    this.path = path;
  }

  /** Navigates straight to this page. */
  async open() {
    await this.page.goto(this.path);
  }
}
