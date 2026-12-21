import { BasePage, parsePrice } from './BasePage.js';
import { Header } from './components/Header.js';

export class CheckoutOverviewPage extends BasePage {
  constructor(page) {
    super(page, '/checkout-step-two.html');
    this.header = new Header(page);

    // Scoped for the same reason as in CartPage.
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

  async getItemPrices() {
    await this.container.waitFor();
    const texts = await this.itemPrices.allTextContents();
    return texts.map(parsePrice);
  }

  async getPrice(name) {
    return parsePrice(await this.itemByName(name).getByTestId('inventory-item-price').textContent());
  }

  async getSubtotal() {
    return parsePrice(await this.subtotalLabel.textContent());
  }

  async getTax() {
    return parsePrice(await this.taxLabel.textContent());
  }

  async getTotal() {
    return parsePrice(await this.totalLabel.textContent());
  }
}
