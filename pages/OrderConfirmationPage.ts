import type { Locator, Page } from '@playwright/test';

export class OrderConfirmationPage {
  readonly title: Locator;
  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly ponyExpress: Locator;
  readonly backToProductsButton: Locator;
  readonly shoppingCartBadge: Locator;
  readonly shoppingCartLink: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    this.ponyExpress = page.getByTestId('pony-express');
    this.backToProductsButton = page.getByTestId('back-to-products');
    this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
    this.shoppingCartLink = page.getByTestId('shopping-cart-link');
  }

  async getConfirmationHeading(): Promise<string> {
    return (await this.completeHeader.innerText()).trim();
  }

  async getConfirmationMessage(): Promise<string> {
    return (await this.completeText.innerText()).trim();
  }

  async backToProducts(): Promise<void> {
    await this.backToProductsButton.click();
  }
}
