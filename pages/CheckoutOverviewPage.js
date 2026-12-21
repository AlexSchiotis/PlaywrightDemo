import { BasePage } from './BasePage.js';
import { Header } from './components/Header.js';

/** Checkout step two: order summary with prices, tax and total. */
export class CheckoutOverviewPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, '/checkout-step-two.html');
    this.header = new Header(page);

    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  async finish() {
    await this.finishButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }

  /**
   * Waits for the overview page first: the cart and products pages use the
   * same price element, and allTextContents() does not wait.
   * @returns {Promise<number[]>}
   */
  async getItemPrices() {
    await this.finishButton.waitFor();
    const texts = await this.itemPrices.allTextContents();
    return texts.map((text) => Number(text.replace('$', '')));
  }

  /** Reads the number from a label such as "Item total: $29.99". */
  async #readAmount(locator) {
    const text = await locator.textContent();
    return Number(text.split('$')[1]);
  }

  async getSubtotal() {
    return this.#readAmount(this.subtotalLabel);
  }

  async getTax() {
    return this.#readAmount(this.taxLabel);
  }

  async getTotal() {
    return this.#readAmount(this.totalLabel);
  }
}
