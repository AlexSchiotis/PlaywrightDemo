import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';
import { Header } from './components/Header.js';

export class CheckoutInfoPage extends BasePage {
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

  async fillCustomerInfo({ firstName, lastName, postalCode }) {
    await this.#fillAndConfirm(this.firstNameInput, firstName);
    await this.#fillAndConfirm(this.lastNameInput, lastName);
    await this.#fillAndConfirm(this.postalCodeInput, postalCode);
  }

  async continue() {
    await this.continueButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }

  // On WebKit the form can re-render just after it appears and wipe the first value typed.
  async #fillAndConfirm(input, value) {
    await expect(async () => {
      await input.fill(value);
      await expect(input).toHaveValue(value, { timeout: 1_000 });
    }).toPass({ timeout: 10_000 });
  }
}
