import type { Locator, Page } from '@playwright/test';
import type { CartItem } from '../types/cart';
import { centsToDollars, parseCurrencyToCents } from '../utils/money';
export type { CartItem } from '../types/cart';

export class CartPage {
  readonly cartTitle: Locator;
  readonly cartList: Locator;
  readonly cartItems: Locator;
  readonly productNames: Locator;
  readonly productDescriptions: Locator;
  readonly productPrices: Locator;
  readonly productQuantities: Locator;
  readonly shoppingCartBadge: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.cartTitle = page.getByTestId('title');
    this.cartList = page.getByTestId('cart-list');
    this.cartItems = page.getByTestId('inventory-item');
    this.productNames = page.getByTestId('inventory-item-name');
    this.productDescriptions = page.getByTestId('inventory-item-desc');
    this.productPrices = page.getByTestId('inventory-item-price');
    this.productQuantities = page.getByTestId('item-quantity');
    this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
    this.checkoutButton = page.getByTestId('checkout');
  }

  getCartItem(productName: string): Locator {
    return this.cartItems.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }

  async removeProduct(productName: string): Promise<void> {
    await this.getCartItem(productName)
      .getByRole('button', { name: 'Remove', exact: true })
      .click();
  }

  async getCartItems(): Promise<CartItem[]> {
    const cartItemLocators = await this.cartItems.all();
    const parsedItems = await Promise.all(
      cartItemLocators.map((cartItem) => this.readCartItem(cartItem)),
    );

    return parsedItems.map(({ item }) => item);
  }

  async getProductPrice(productName: string): Promise<number> {
    const priceText = await this.getCartItem(productName)
      .getByTestId('inventory-item-price')
      .innerText();
    return centsToDollars(this.parsePriceToCents(priceText));
  }

  async getProductQuantity(productName: string): Promise<number> {
    const quantityText = await this.getCartItem(productName)
      .getByTestId('item-quantity')
      .innerText();
    return this.parseQuantity(quantityText);
  }

  async getCartSubtotal(): Promise<number> {
    const cartItemLocators = await this.cartItems.all();
    const parsedItems = await Promise.all(
      cartItemLocators.map((cartItem) => this.readCartItem(cartItem)),
    );

    const subtotalCents = parsedItems.reduce((subtotal, { item, priceCents }) => {
      const itemSubtotalCents = priceCents * item.quantity;
      const updatedSubtotalCents = subtotal + itemSubtotalCents;

      if (
        !Number.isSafeInteger(itemSubtotalCents) ||
        !Number.isSafeInteger(updatedSubtotalCents)
      ) {
        throw new Error('Cart subtotal exceeds safe integer precision');
      }

      return updatedSubtotalCents;
    }, 0);

    return centsToDollars(subtotalCents);
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  private async readCartItem(
    cartItem: Locator,
  ): Promise<{ item: CartItem; priceCents: number }> {
    const [rawName, rawDescription, rawPrice, rawQuantity] = await Promise.all([
      cartItem.getByTestId('inventory-item-name').innerText(),
      cartItem.getByTestId('inventory-item-desc').innerText(),
      cartItem.getByTestId('inventory-item-price').innerText(),
      cartItem.getByTestId('item-quantity').innerText(),
    ]);

    const name = rawName.trim();
    const description = rawDescription.trim();
    if (!name) {
      throw new Error('Cart item product name must not be empty');
    }
    if (!description) {
      throw new Error(`Cart item description for "${name}" must not be empty`);
    }

    const priceCents = this.parsePriceToCents(rawPrice, name);
    const quantity = this.parseQuantity(rawQuantity, name);

    return {
      item: {
        name,
        description,
        price: centsToDollars(priceCents),
        quantity,
      },
      priceCents,
    };
  }

  private parsePriceToCents(priceText: string, productName?: string): number {
    let totalCents: number;
    try {
      totalCents = parseCurrencyToCents(priceText);
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      throw new Error(
        `Invalid price${productName ? ` for "${productName}"` : ''}: "${priceText}". ${error.message}`,
      );
    }

    if (totalCents <= 0) {
      throw new Error(
        `Invalid price${productName ? ` for "${productName}"` : ''}: "${priceText}"`,
      );
    }

    return totalCents;
  }

  private parseQuantity(quantityText: string, productName?: string): number {
    const normalizedQuantity = quantityText.trim();
    if (!/^[1-9]\d*$/.test(normalizedQuantity)) {
      throw new Error(
        `Invalid quantity${productName ? ` for "${productName}"` : ''}: "${quantityText}"`,
      );
    }

    const quantity = Number(normalizedQuantity);
    if (!Number.isSafeInteger(quantity)) {
      throw new Error(
        `Invalid quantity${productName ? ` for "${productName}"` : ''}: "${quantityText}"`,
      );
    }

    return quantity;
  }
}
