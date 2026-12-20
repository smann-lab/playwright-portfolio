import { expect } from '@playwright/test';
import { test } from '../fixtures/test-fixtures';
import { ProductsPage } from '../pages/ProductsPage';
import { products } from '../test-data/products';

test.describe('Products', { tag: '@regression' }, () => {
  let productsPage: ProductsPage;

  test.beforeEach(async ({ authenticatedPage }) => {
    productsPage = new ProductsPage(authenticatedPage);

    await expect(productsPage.productsTitle).toBeVisible();
    await expect(productsPage.productsTitle).toHaveText('Products');
    await expect(productsPage.productCards).toHaveCount(6);
  });

  test('TC_PROD_001 - Verify product inventory', async () => {
    await expect(productsPage.productsTitle).toBeVisible();
    await expect(productsPage.inventoryContainer).toBeVisible();
    await expect(productsPage.productCards).toHaveCount(6);
  });

  test('TC_PROD_002 - Verify product information', async () => {
    const productCards = await productsPage.productCards.all();

    for (const productCard of productCards) {
      const productName = productCard.getByTestId('inventory-item-name');
      const productPrice = productCard.getByTestId('inventory-item-price');

      await expect(productCard).toBeVisible();
      await expect(productName).toBeVisible();
      await expect(productName).toHaveText(/\S+/);
      await expect(productPrice).toBeVisible();
      await expect(productPrice).toHaveText(/^\$\d+(?:\.\d{2})?$/);
    }

    await expect.poll(() => productsPage.getProductNames()).toHaveLength(6);
    await expect.poll(() => productsPage.getProductPrices()).toHaveLength(6);
    await expect
      .poll(async () => {
        const prices = await productsPage.getProductPrices();
        return prices.every((price) => Number.isFinite(price) && price > 0);
      })
      .toBe(true);
  });

  test(
    'TC_PROD_003 - Add product to cart',
    { tag: '@smoke' },
    async () => {
    await productsPage.addProductToCart(products.backpack);

    await expect(productsPage.shoppingCartBadge).toBeVisible();
    await expect(productsPage.shoppingCartBadge).toHaveText('1');
    await expect(
      productsPage
        .getProductCard(products.backpack)
        .getByRole('button', { name: 'Remove', exact: true }),
    ).toBeVisible();
  });

  test('TC_PROD_004 - Remove product from cart', async () => {
    await productsPage.addProductToCart(products.backpack);

    await expect(productsPage.shoppingCartBadge).toBeVisible();
    await expect(productsPage.shoppingCartBadge).toHaveText('1');
    await productsPage.removeProductFromCart(products.backpack);

    await expect(productsPage.shoppingCartBadge).toBeHidden();
    await expect(
      productsPage
        .getProductCard(products.backpack)
        .getByRole('button', { name: 'Add to cart', exact: true }),
    ).toBeVisible();
  });

  test('TC_PROD_005 - Add multiple products', async () => {
    await productsPage.addProductToCart(products.backpack);
    await productsPage.addProductToCart(products.bikeLight);

    await expect(productsPage.shoppingCartBadge).toBeVisible();
    await expect(productsPage.shoppingCartBadge).toHaveText('2');
    await expect(
      productsPage
        .getProductCard(products.backpack)
        .getByRole('button', { name: 'Remove', exact: true }),
    ).toBeVisible();
    await expect(
      productsPage
        .getProductCard(products.bikeLight)
        .getByRole('button', { name: 'Remove', exact: true }),
    ).toBeVisible();
  });

  test('TC_PROD_006 - Sort products alphabetically A-Z', async () => {
    const originalNames = await productsPage.getProductNames();
    const expectedNames = [...originalNames].sort((first, second) =>
      first.localeCompare(second),
    );

    await productsPage.sortProducts('Name (A to Z)');

    await expect
      .poll(() => productsPage.getProductNames())
      .toEqual(expectedNames);
  });

  test('TC_PROD_007 - Sort products alphabetically Z-A', async () => {
    const originalNames = await productsPage.getProductNames();
    const expectedNames = [...originalNames].sort((first, second) =>
      second.localeCompare(first),
    );

    await productsPage.sortProducts('Name (Z to A)');

    await expect
      .poll(() => productsPage.getProductNames())
      .toEqual(expectedNames);
  });

  test('TC_PROD_008 - Sort products by price, low to high', async () => {
    const originalPrices = await productsPage.getProductPrices();
    const expectedPrices = [...originalPrices].sort(
      (first, second) => first - second,
    );

    await productsPage.sortProducts('Price (low to high)');

    await expect
      .poll(() => productsPage.getProductPrices())
      .toEqual(expectedPrices);
  });

  test('TC_PROD_009 - Sort products by price, high to low', async () => {
    const originalPrices = await productsPage.getProductPrices();
    const expectedPrices = [...originalPrices].sort(
      (first, second) => second - first,
    );

    await productsPage.sortProducts('Price (high to low)');

    await expect
      .poll(() => productsPage.getProductPrices())
      .toEqual(expectedPrices);
  });
});
