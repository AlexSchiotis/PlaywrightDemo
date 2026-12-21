import { BasePage, exactText, parsePrice } from './BasePage.js';
import { Header } from './components/Header.js';

export class InventoryPage extends BasePage {
  constructor(page) {
    super(page, '/inventory.html');
    this.header = new Header(page);

    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemImages = this.items.getByRole('img');
    this.sortDropdown = page.getByTestId('product-sort-container');
  }

  itemByName(name) {
    return this.itemCardByName(this.items, name);
  }

  async addToCart(name) {
    await this.itemByName(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeFromCart(name) {
    await this.itemByName(name).getByRole('button', { name: 'Remove' }).click();
  }

  async openItem(name) {
    await this.itemNames.filter({ hasText: exactText(name) }).click();
  }

  async sortBy(option) {
    await this.sortDropdown.selectOption(option);
  }

  // allTextContents() doesn't wait, so wait for the page first.
  async getItemNames() {
    await this.sortDropdown.waitFor();
    return this.itemNames.allTextContents();
  }

  async getItemPrices() {
    await this.sortDropdown.waitFor();
    const texts = await this.itemPrices.allTextContents();
    return texts.map(parsePrice);
  }

  async getItemImageSources() {
    await this.sortDropdown.waitFor();
    return this.itemImages.evaluateAll((images) => images.map((image) => image.getAttribute('src')));
  }

  // Name and price of each product, in the order shown.
  async getItems() {
    const names = await this.getItemNames();
    const prices = await this.getItemPrices();
    return names.map((name, i) => ({ name, price: prices[i] }));
  }

  async getPrice(name) {
    await this.sortDropdown.waitFor();
    return parsePrice(await this.itemByName(name).getByTestId('inventory-item-price').textContent());
  }
}
