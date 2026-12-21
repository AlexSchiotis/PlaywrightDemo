import { BasePage } from './BasePage.js';
import { Header } from './components/Header.js';

export class CheckoutCompletePage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, '/checkout-complete.html');
    this.header = new Header(page);

    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  async backHome() {
    await this.backHomeButton.click();
  }
}
