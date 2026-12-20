import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

export class ProductDetailsPage {
  readonly productName: Locator;
  readonly productDescription: Locator;
  readonly productPrice: Locator;
  readonly productImage: Locator;
  readonly addToCartButton: Locator;
  readonly removeButton: Locator;
  readonly shoppingCartBadge: Locator;
  readonly backToProductsButton: Locator;
  readonly shoppingCartLink: Locator;

  constructor(private readonly page: Page) {
    this.productName = page.locator('.inventory_details_name');
    this.productDescription = page.locator('.inventory_details_desc');
    this.productPrice = page.locator('.inventory_details_price');
    this.productImage = page.locator('.inventory_details_img');
    this.addToCartButton = page.getByRole('button', {
      name: 'Add to cart',
      exact: true,
    });
    this.removeButton = page.getByRole('button', {
      name: 'Remove',
      exact: true,
    });
    this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
    this.backToProductsButton = page.getByTestId('back-to-products');
    this.shoppingCartLink = page.getByTestId('shopping-cart-link');
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async backToProducts(): Promise<void> {
    await this.backToProductsButton.click();
  }

  async openCart(): Promise<void> {
    await this.shoppingCartLink.click();
    await expect(this.page.getByTestId('cart-list')).toBeVisible();
  }
}
