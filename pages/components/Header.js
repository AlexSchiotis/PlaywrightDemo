import { expect } from '@playwright/test';

/**
 * The header and side menu shown on every page after login.
 * Logged-in page objects create one of these as `this.header`.
 */
export class Header {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;

    this.title = page.getByTestId('title');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    // The slide-out menu panel has no data-test attribute, so this uses the
    // class from the menu library it is built with (react-burger-menu).
    this.menuPanel = page.locator('.bm-menu-wrap');
    this.allItemsLink = page.getByTestId('inventory-sidebar-link');
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetAppStateLink = page.getByTestId('reset-sidebar-link');
  }

  async openCart() {
    await this.cartLink.click();
  }

  /**
   * Opens the side menu and waits until its links are actually on screen.
   *
   * "Open" is checked with toBeInViewport() on the Logout link, because
   * the other signals are unreliable here:
   * - visibility: when closed, the menu slides 300px off-screen, but
   *   Playwright still counts its links as "visible";
   * - aria-hidden="false": after opening a page directly (as tests do when
   *   starting from a saved session), WebKit sometimes reports the menu open
   *   while the panel is display:none, so the links have no size and can't
   *   be clicked. Firefox sometimes ignores the first click instead.
   *
   * If the links are not on screen within 2 seconds, this closes the menu
   * (Escape) if it claims to be open, then clicks the button again. Closing
   * and reopening clears the WebKit state.
   */
  async openMenu() {
    await expect(async () => {
      if ((await this.menuPanel.getAttribute('aria-hidden')) === 'false') {
        await this.page.keyboard.press('Escape');
        await expect(this.menuPanel).toHaveAttribute('aria-hidden', 'true', { timeout: 2_000 });
      }
      await this.menuButton.click();
      await expect(this.logoutLink).toBeInViewport({ timeout: 2_000 });
    }).toPass({ timeout: 15_000 });
  }

  async logout() {
    await this.openMenu();
    await this.logoutLink.click();
  }

  async resetAppState() {
    await this.openMenu();
    await this.resetAppStateLink.click();
  }
}
