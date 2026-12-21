import { BasePage } from './BasePage.js';
import { Header } from './components/Header.js';

export class InventoryItemPage extends BasePage {
  constructor(page) {
    super(page, '/inventory-item.html');
    this.header = new Header(page);

    this.backButton = page.getByTestId('back-to-products');
    this.itemName = page.getByTestId('inventory-item-name');
  }
}
