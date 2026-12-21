import { test, expect } from '../../fixtures/test.js';
import { allProducts, sortOptions } from '../../data/testData.js';

const byName = (a, b) => a.name.localeCompare(b.name);
const byPrice = (a, b) => a.price - b.price;
const reversed = (compare) => (a, b) => compare(b, a);

// Each sort is applied after the opposite one, so a test only passes if the list really moves.
// Two products share a price, so price sorts compare prices only, not which of the two comes first.
const cases = [
  { title: 'Name (A to Z)', option: sortOptions.nameAsc, opposite: sortOptions.nameDesc, key: 'name', compare: byName },
  { title: 'Name (Z to A)', option: sortOptions.nameDesc, opposite: sortOptions.nameAsc, key: 'name', compare: reversed(byName) },
  { title: 'Price (low to high)', option: sortOptions.priceAsc, opposite: sortOptions.priceDesc, key: 'price', compare: byPrice },
  { title: 'Price (high to low)', option: sortOptions.priceDesc, opposite: sortOptions.priceAsc, key: 'price', compare: reversed(byPrice) },
];

test.describe('Product sorting', { tag: '@regression' }, () => {
  test.beforeEach(async ({ authFlow }) => {
    await authFlow.openInventoryLoggedIn();
  });

  for (const { title, option, opposite, key, compare } of cases) {
    test(`${title} orders the products by ${key}`, async ({ inventoryPage }) => {
      const items = await inventoryPage.getItems();
      const orderBy = (cmp) => [...items].sort(cmp).map((item) => item[key]);
      const shownOrder = async () => (await inventoryPage.getItems()).map((item) => item[key]);

      await inventoryPage.sortBy(opposite);
      await expect.poll(shownOrder, 'the opposite sort was not applied').toEqual(orderBy(reversed(compare)));

      await inventoryPage.sortBy(option);
      await expect.poll(shownOrder).toEqual(orderBy(compare));

      const sorted = await inventoryPage.getItems();
      expect(sorted.map((item) => item.name).sort(), 'products lost or duplicated').toEqual([...allProducts].sort());
      expect([...sorted].sort(byName), 'a price moved to another product').toEqual([...items].sort(byName));
    });
  }
});
