// The test accounts and password are published on the saucedemo.com login page.
export const users = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
};

export const password = 'secret_sauce';

export const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
  fleeceJacket: 'Sauce Labs Fleece Jacket',
  onesie: 'Sauce Labs Onesie',
  redTShirt: 'Test.allTheThings() T-Shirt (Red)',
};

// Checked against the live shop by the first test in purchase-flow.spec.js.
export const allProducts = Object.values(products);

export const customer = {
  firstName: 'Test',
  lastName: 'User',
  postalCode: '12345',
};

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
  notLoggedIn: (path) => `Epic sadface: You can only access '${path}' when you are logged in.`,
};

// `path` is how the error message names the page (without the query string).
export const protectedPages = [
  { name: 'products', url: '/inventory.html', path: '/inventory.html' },
  { name: 'product detail', url: '/inventory-item.html?id=4', path: '/inventory-item.html' },
  { name: 'cart', url: '/cart.html', path: '/cart.html' },
  { name: 'checkout info', url: '/checkout-step-one.html', path: '/checkout-step-one.html' },
  { name: 'checkout overview', url: '/checkout-step-two.html', path: '/checkout-step-two.html' },
  { name: 'checkout complete', url: '/checkout-complete.html', path: '/checkout-complete.html' },
];

export const sessionCookieName = 'session-username';
