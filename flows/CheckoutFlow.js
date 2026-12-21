/**
 * Cart and checkout workflows that span several pages.
 * Start these from the products page, after logging in.
 */
export class CheckoutFlow {
  /**
   * @param {{
   *   inventoryPage: import('../pages/InventoryPage.js').InventoryPage,
   *   cartPage: import('../pages/CartPage.js').CartPage,
   *   checkoutInfoPage: import('../pages/CheckoutInfoPage.js').CheckoutInfoPage,
   *   checkoutOverviewPage: import('../pages/CheckoutOverviewPage.js').CheckoutOverviewPage,
   * }} pages
   */
  constructor({ inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) {
    this.inventoryPage = inventoryPage;
    this.cartPage = cartPage;
    this.checkoutInfoPage = checkoutInfoPage;
    this.checkoutOverviewPage = checkoutOverviewPage;
  }

  /** @param {string[]} productNames */
  async addProductsToCart(productNames) {
    for (const name of productNames) {
      await this.inventoryPage.addToCart(name);
    }
  }

  /**
   * Adds the products, goes through the cart and fills in customer info,
   * stopping on the overview page so a test can check prices before finishing.
   * @param {string[]} productNames
   * @param {{ firstName: string, lastName: string, postalCode: string }} customer
   */
  async goToOverview(productNames, customer) {
    await this.addProductsToCart(productNames);
    await this.inventoryPage.header.openCart();
    await this.cartPage.checkout();
    await this.checkoutInfoPage.fillCustomerInfo(customer);
    await this.checkoutInfoPage.continue();
  }

  /** Runs the whole checkout and lands on the order-complete page. */
  async completeOrder(productNames, customer) {
    await this.goToOverview(productNames, customer);
    await this.checkoutOverviewPage.finish();
  }
}
