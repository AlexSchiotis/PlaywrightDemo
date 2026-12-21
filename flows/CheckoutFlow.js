export class CheckoutFlow {
  constructor({ inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) {
    this.inventoryPage = inventoryPage;
    this.cartPage = cartPage;
    this.checkoutInfoPage = checkoutInfoPage;
    this.checkoutOverviewPage = checkoutOverviewPage;
  }

  async addProductsToCart(productNames) {
    for (const name of productNames) {
      await this.inventoryPage.addToCart(name);
    }
  }

  // Stops on the overview so a test can check the totals before finishing.
  async goToOverview(productNames, customer) {
    await this.addProductsToCart(productNames);
    await this.inventoryPage.header.openCart();
    await this.cartPage.checkout();
    await this.checkoutInfoPage.fillCustomerInfo(customer);
    await this.checkoutInfoPage.continue();
  }

  async completeOrder(productNames, customer) {
    await this.goToOverview(productNames, customer);
    await this.checkoutOverviewPage.finish();
  }

  // Starts from the cart and goes as far through checkout as the app allows, stopping at the first
  // blocked step. For known-defect tests, which must pass whichever way the defect gets fixed.
  async attemptCheckout(customer) {
    const steps = [
      () => this.cartPage.checkout(),
      () => this.checkoutInfoPage.fillCustomerInfo(customer),
      () => this.checkoutInfoPage.continue(),
      () => this.checkoutOverviewPage.finish(),
    ];
    for (const step of steps) {
      try {
        await step();
      } catch {
        return;
      }
    }
    // Finish was clicked: wait for the overview to go away, so a check for "no confirmation"
    // can't run before the next page has rendered. If a fix keeps the user here, carry on.
    await this.checkoutOverviewPage.finishButton.waitFor({ state: 'detached', timeout: 5_000 }).catch(() => {});
  }
}
