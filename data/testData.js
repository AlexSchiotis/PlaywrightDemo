/**
 * Non-sensitive test data: product names, form input and expected messages.
 * Anything secret belongs in .env and config/credentials.js instead.
 */

export const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
  fleeceJacket: 'Sauce Labs Fleece Jacket',
  onesie: 'Sauce Labs Onesie',
  redTShirt: 'Test.allTheThings() T-Shirt (Red)',
};

/**
 * Every product in the shop, as a list. Parameterized tests loop over this.
 * tests/checkout/purchase-flow.spec.js checks it still matches the live
 * inventory, so it cannot silently go out of date.
 */
export const allProducts = Object.values(products);

export const customer = {
  firstName: 'Test',
  lastName: 'User',
  postalCode: '12345',
};

/** Values of the product sort dropdown on the inventory page. */
export const sortOptions = {
  nameAsc: 'az',
  nameDesc: 'za',
  priceAsc: 'lohi',
  priceDesc: 'hilo',
};

export const messages = {
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  usernameRequired: 'Epic sadface: Username is required',
  passwordRequired: 'Epic sadface: Password is required',
  wrongCredentials: 'Epic sadface: Username and password do not match any user in this service',
  firstNameRequired: 'Error: First Name is required',
  lastNameRequired: 'Error: Last Name is required',
  postalCodeRequired: 'Error: Postal Code is required',
  orderComplete: 'Thank you for your order!',
  /** Shown on the login page after trying to open a protected page logged out. */
  notLoggedIn: (path) => `Epic sadface: You can only access '${path}' when you are logged in.`,
};

/**
 * Pages that need a login. `url` is what to open; `path` is how the
 * site names the page in its error message (without the query string).
 */
export const protectedPages = [
  { name: 'products', url: '/inventory.html', path: '/inventory.html' },
  { name: 'product detail', url: '/inventory-item.html?id=4', path: '/inventory-item.html' },
  { name: 'cart', url: '/cart.html', path: '/cart.html' },
  { name: 'checkout info', url: '/checkout-step-one.html', path: '/checkout-step-one.html' },
  { name: 'checkout overview', url: '/checkout-step-two.html', path: '/checkout-step-two.html' },
  { name: 'checkout complete', url: '/checkout-complete.html', path: '/checkout-complete.html' },
];

/** Name of the cookie saucedemo uses to remember who is logged in. */
export const sessionCookieName = 'session-username';
