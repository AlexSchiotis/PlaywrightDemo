import { BasePage } from './BasePage.js';
import { Header } from './components/Header.js';

export class CartPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, '/cart.html');
    this.header = new Header(page);

    this.cartList = page.getByTestId('cart-list');
    this.items = this.cartList.getByTestId('inventory-item');
    this.itemNames = this.cartList.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  itemByName(name) {
    return this.items.filter({ hasText: name });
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
   * allTextContents() reads the page immediately without waiting, so first
   * wait for the cart list. Otherwise this could run while the previous
   * page is still showing and return its items. In tests, prefer
   * `await expect(cartPage.itemNames).toHaveText([...])`, which retries.
   * @returns {Promise<string[]>}
   */
  async getItemNames() {
    await this.cartList.waitFor();
    return this.itemNames.allTextContents();
  }
}
