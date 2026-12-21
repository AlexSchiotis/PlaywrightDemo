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
}
