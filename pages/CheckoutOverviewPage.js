import { BasePage, parsePrice } from './BasePage.js';
import { Header } from './components/Header.js';

/** Checkout step two: order summary with prices, tax and total. */
export class CheckoutOverviewPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, '/checkout-step-two.html');
    this.header = new Header(page);

    // Scoped to the summary container: the cart page uses the same item
    // test ids, so unscoped locators could match it during navigation.
    this.container = page.getByTestId('checkout-summary-container');
    this.items = this.container.getByTestId('inventory-item');
    this.itemNames = this.container.getByTestId('inventory-item-name');
    this.itemPrices = this.container.getByTestId('inventory-item-price');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  itemByName(name) {
    return this.itemCardByName(this.items, name);
  }

  async finish() {
    await this.finishButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }

  /**
   * Prices of every item in the summary. Waits for the page first, since
   * allTextContents() reads immediately.
   * @returns {Promise<number[]>}
   */
  async getItemPrices() {
    await this.container.waitFor();
    const texts = await this.itemPrices.allTextContents();
    return texts.map(parsePrice);
  }

  /** The price of one product as shown in the summary. */
  async getPrice(name) {
    return parsePrice(await this.itemByName(name).getByTestId('inventory-item-price').textContent());
  }

  /** "Item total: $37.98" -> 37.98 */
  async getSubtotal() {
    return parsePrice(await this.subtotalLabel.textContent());
  }

  /** "Tax: $3.04" -> 3.04 */
  async getTax() {
    return parsePrice(await this.taxLabel.textContent());
  }

  /** "Total: $41.02" -> 41.02 */
  async getTotal() {
    return parsePrice(await this.totalLabel.textContent());
  }
}
