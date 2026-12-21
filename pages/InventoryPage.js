import { BasePage, exactText, parsePrice } from './BasePage.js';
import { Header } from './components/Header.js';

export class InventoryPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, '/inventory.html');
    this.header = new Header(page);

    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortDropdown = page.getByTestId('product-sort-container');
  }

  /** The product card whose name is exactly this. */
  itemByName(name) {
    return this.itemCardByName(this.items, name);
  }

  async addToCart(name) {
    await this.itemByName(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeFromCart(name) {
    await this.itemByName(name).getByRole('button', { name: 'Remove' }).click();
  }

  /** Opens the product's detail page. */
  async openItem(name) {
    await this.itemNames.filter({ hasText: exactText(name) }).click();
  }

  /** @param {string} option  a value from sortOptions in data/testData.js */
  async sortBy(option) {
    await this.sortDropdown.selectOption(option);
  }

  /** @returns {Promise<string[]>} */
  async getItemNames() {
    await this.sortDropdown.waitFor();
    return this.itemNames.allTextContents();
  }

  /** @returns {Promise<number[]>} prices as numbers, e.g. 29.99 */
  async getItemPrices() {
    await this.sortDropdown.waitFor();
    const texts = await this.itemPrices.allTextContents();
    return texts.map(parsePrice);
  }

  /** The price of one product as shown on its card. */
  async getPrice(name) {
    await this.sortDropdown.waitFor();
    return parsePrice(await this.itemByName(name).getByTestId('inventory-item-price').textContent());
  }
}
