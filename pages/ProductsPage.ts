import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { centsToDollars, parseCurrencyToCents } from '../utils/money';

export class ProductsPage {
  readonly productsTitle: Locator;
  readonly inventoryContainer: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly shoppingCartLink: Locator;
  readonly shoppingCartBadge: Locator;
  readonly sortingDropdown: Locator;

  constructor(private readonly page: Page) {
    this.productsTitle = page.getByTestId('title');
    this.inventoryContainer = page.getByTestId('inventory-container');
    this.productCards = page.getByTestId('inventory-item');
    this.productNames = page.getByTestId('inventory-item-name');
    this.productPrices = page.getByTestId('inventory-item-price');
    this.shoppingCartLink = page.getByTestId('shopping-cart-link');
    this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
    this.sortingDropdown = page.getByTestId('product-sort-container');
  }

  getProductCard(productName: string): Locator {
    return this.productCards.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.getProductCard(productName)
      .getByRole('button', { name: 'Add to cart', exact: true })
      .click();
  }

  async removeProductFromCart(productName: string): Promise<void> {
    await this.getProductCard(productName)
      .getByRole('button', { name: 'Remove', exact: true })
      .click();
  }

  async openProductDetails(productName: string): Promise<void> {
    await this.getProductCard(productName)
      .getByText(productName, { exact: true })
      .click();
  }

  async getProductNames(): Promise<string[]> {
    const names = await this.productNames.allInnerTexts();
    return names.map((name) => name.trim());
  }

  async getProductPrices(): Promise<number[]> {
    const prices = await this.productPrices.allInnerTexts();
    return prices.map((price) =>
      centsToDollars(parseCurrencyToCents(price)),
    );
  }

  async sortProducts(option: string): Promise<void> {
    await this.sortingDropdown.selectOption({ label: option });
  }

  async openCart(): Promise<void> {
    await this.shoppingCartLink.click();
    await expect(this.page.getByTestId('cart-list')).toBeVisible();
  }
}
