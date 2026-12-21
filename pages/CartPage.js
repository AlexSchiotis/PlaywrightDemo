import { BasePage, parsePrice } from './BasePage.js';
import { Header } from './components/Header.js';

export class CartPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, '/cart.html');
    this.header = new Header(page);

    // Everything below is scoped to the cart page's own container. The
    // products and checkout pages use the same item test ids, so unscoped
    // locators could match the previous page while the cart is loading.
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

  /**
   * allTextContents() does not wait, so wait for the cart first. In tests,
   * prefer `await expect(cartPage.itemNames).toHaveText([...])`, which retries.
   * @returns {Promise<string[]>}
   */
  async getItemNames() {
    await this.container.waitFor();
    return this.itemNames.allTextContents();
  }

  /** The price of one product as shown in the cart. */
  async getPrice(name) {
    return parsePrice(await this.itemByName(name).getByTestId('inventory-item-price').textContent());
  }
}
