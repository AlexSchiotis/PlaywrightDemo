/**
 * Builds a regex that matches the whole text exactly, so "Sauce Labs Bolt
 * T-Shirt" does not also match a card whose description mentions it.
 * @param {string} text
 */
export function exactText(text) {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${escaped}$`);
}

/**
 * Turns price text into a number: "$29.99" -> 29.99,
 * "Item total: $37.98" -> 37.98, "Tax: $3.04" -> 3.04.
 * @param {string | null} text
 */
export function parsePrice(text) {
  return Number((text ?? '').replace(/[^0-9.]/g, ''));
}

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

  /**
   * From a list of product cards, the one whose name is exactly `name`.
   * Used by every page that lists products (inventory, cart, overview).
   * @param {import('@playwright/test').Locator} items
   * @param {string} name
   */
  itemCardByName(items, name) {
    return items.filter({
      has: this.page.getByTestId('inventory-item-name').filter({ hasText: exactText(name) }),
    });
  }
}
