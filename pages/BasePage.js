// Exact match, so a product name doesn't also match a card whose description mentions it.
export function exactText(text) {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${escaped}$`);
}

// "$29.99", "Item total: $37.98", "Tax: $3.04" -> number
export function parsePrice(text) {
  return Number((text ?? '').replace(/[^0-9.]/g, ''));
}

export class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page, path) {
    this.page = page;
    this.path = path;
  }

  // Don't wait for "load": the live site sometimes leaves an image or script hanging long after
  // the page is usable. Callers check for the content they need instead.
  async open() {
    await this.page.goto(this.path, { waitUntil: 'domcontentloaded' });
  }

  itemCardByName(items, name) {
    return items.filter({
      has: this.page.getByTestId('inventory-item-name').filter({ hasText: exactText(name) }),
    });
  }
}
