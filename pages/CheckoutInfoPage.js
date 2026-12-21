import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';
import { Header } from './components/Header.js';

/** Checkout step one: customer name and postal code. */
export class CheckoutInfoPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, '/checkout-step-one.html');
    this.header = new Header(page);

    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.errorMessage = page.getByTestId('error');
  }

  /** @param {{ firstName: string, lastName: string, postalCode: string }} customer */
  async fillCustomerInfo({ firstName, lastName, postalCode }) {
    await this.#fillAndConfirm(this.firstNameInput, firstName);
    await this.#fillAndConfirm(this.lastNameInput, lastName);
    await this.#fillAndConfirm(this.postalCodeInput, postalCode);
  }

  /**
   * Fills a field and checks the value stuck, filling again if it did not.
   * On WebKit the form sometimes re-renders just after it appears, which
   * wipes a value typed in the first few milliseconds (seen on First Name).
   * A person cannot type that fast, so this is a test-timing issue, not
   * a bug in the site.
   */
  async #fillAndConfirm(input, value) {
    await expect(async () => {
      await input.fill(value);
      await expect(input).toHaveValue(value, { timeout: 1_000 });
    }).toPass({ timeout: 10_000 });
  }

  async continue() {
    await this.continueButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }
}
