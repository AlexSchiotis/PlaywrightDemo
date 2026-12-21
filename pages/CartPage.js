import { BasePage, parsePrice } from './BasePage.js';
import { Header } from './components/Header.js';

export class CartPage extends BasePage {
  constructor(page) {
    super(page, '/cart.html');
    this.header = new Header(page);

    // Scoped to the cart container: the products and checkout pages use the same item test ids,
    // so unscoped locators can match the previous page while the cart loads.
    this.container = page.getByTestId('cart-contents-container');
    this.items = this.container.getByTestId('inventory-item');
    this.itemNames = this.container.getByTestId('inventory-item-name');
    this.itemPrices = this.container.getByTestId('inventory-item-price');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  itemByName(name) {
    return this.itemCardByName(this.items, name);
  }

  async removeItem(name) {
    await this.itemByName(name).getByRole('button', { name: 'Remove' }).click();
  }

  async checkout() {
    await this.checkoutButton.click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }

  async getItemNames() {
    await this.container.waitFor();
    return this.itemNames.allTextContents();
  }

  async getPrice(name) {
    return parsePrice(await this.itemByName(name).getByTestId('inventory-item-price').textContent());
  }
}
