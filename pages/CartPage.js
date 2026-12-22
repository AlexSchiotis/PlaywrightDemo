import { expect } from '@playwright/test';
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

  // On Firefox a click right after the cart opens is sometimes ignored, so click again if the
  // page hasn't moved on. Never clicks once it has; still fails if Checkout really doesn't work.
  async checkout() {
    const onCart = /\/cart\.html$/;
    await expect(async () => {
      if (!onCart.test(this.page.url())) return;
      await this.checkoutButton.click({ timeout: 2_000 });
      await expect(this.page).not.toHaveURL(onCart, { timeout: 2_000 });
    }).toPass({ timeout: 10_000 });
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
