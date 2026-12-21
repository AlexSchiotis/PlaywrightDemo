import { expect } from '@playwright/test';

export class Header {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;

    this.title = page.getByTestId('title');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    // The menu panel has no data-test attribute; the class comes from react-burger-menu.
    this.menuPanel = page.locator('.bm-menu-wrap');
    this.allItemsLink = page.getByTestId('inventory-sidebar-link');
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetAppStateLink = page.getByTestId('reset-sidebar-link');
  }

  async openCart() {
    await this.cartLink.click();
  }

  // Right after a direct page load the menu misbehaves: WebKit can report it open while it's
  // display:none, and Firefox sometimes ignores the first click. Close and retry until the
  // Logout link is in the viewport. toBeVisible() isn't enough: the closed menu is only moved
  // off-screen.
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
