import type { Locator, Page } from '@playwright/test';
import type { CartItem } from '../types/cart';
import { centsToDollars, parseCurrencyToCents } from '../utils/money';

export class CheckoutOverviewPage {
  readonly title: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productDescriptions: Locator;
  readonly productPrices: Locator;
  readonly productQuantities: Locator;
  readonly paymentInformationLabel: Locator;
  readonly paymentInformationValue: Locator;
  readonly shippingInformationLabel: Locator;
  readonly shippingInformationValue: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly totalPayable: Locator;
  readonly shoppingCartBadge: Locator;
  readonly cancelButton: Locator;
  readonly finishButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.productCards = page.getByTestId('inventory-item');
    this.productNames = page.getByTestId('inventory-item-name');
    this.productDescriptions = page.getByTestId('inventory-item-desc');
    this.productPrices = page.getByTestId('inventory-item-price');
    this.productQuantities = page.getByTestId('item-quantity');
    this.paymentInformationLabel = page.getByTestId('payment-info-label');
    this.paymentInformationValue = page.getByTestId('payment-info-value');
    this.shippingInformationLabel = page.getByTestId('shipping-info-label');
    this.shippingInformationValue = page.getByTestId('shipping-info-value');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.totalPayable = page.getByTestId('total-label');
    this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
    this.cancelButton = page.getByTestId('cancel');
    this.finishButton = page.getByTestId('finish');
  }

  getOverviewItem(productName: string): Locator {
    return this.productCards.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }

  async getOverviewItems(): Promise<CartItem[]> {
    const overviewItems = await this.readOverviewItems();
    return overviewItems.map(({ item }) => item);
  }

  async getPaymentInformation(): Promise<string> {
    return (await this.paymentInformationValue.innerText()).trim();
  }

  async getShippingInformation(): Promise<string> {
    return (await this.shippingInformationValue.innerText()).trim();
  }

  async getDisplayedSubtotal(): Promise<number> {
    return centsToDollars(
      this.parseDisplayedAmountToCents(
        await this.subtotal.innerText(),
        'Item total:',
      ),
    );
  }

  async getDisplayedTax(): Promise<number> {
    return centsToDollars(
      this.parseDisplayedAmountToCents(await this.tax.innerText(), 'Tax:'),
    );
  }

  async getDisplayedTotal(): Promise<number> {
    return centsToDollars(
      this.parseDisplayedAmountToCents(
        await this.totalPayable.innerText(),
        'Total:',
      ),
    );
  }

  async getCalculatedSubtotal(): Promise<number> {
    const overviewItems = await this.readOverviewItems();
    const subtotalCents = overviewItems.reduce(
      (subtotal, { item, priceCents }) => {
        const itemSubtotalCents = priceCents * item.quantity;
        const updatedSubtotalCents = subtotal + itemSubtotalCents;

        if (
          !Number.isSafeInteger(itemSubtotalCents) ||
          !Number.isSafeInteger(updatedSubtotalCents)
        ) {
          throw new Error('Calculated subtotal exceeds safe integer precision');
        }

        return updatedSubtotalCents;
      },
      0,
    );

    return centsToDollars(subtotalCents);
  }

  async cancelCheckout(): Promise<void> {
    await this.cancelButton.click();
  }

  async finishOrder(): Promise<void> {
    await this.finishButton.click();
  }

  private async readOverviewItems(): Promise<
    Array<{ item: CartItem; priceCents: number }>
  > {
    const productCardLocators = await this.productCards.all();
    return Promise.all(
      productCardLocators.map((productCard) => this.readOverviewItem(productCard)),
    );
  }

  private async readOverviewItem(
    productCard: Locator,
  ): Promise<{ item: CartItem; priceCents: number }> {
    const [rawName, rawDescription, rawPrice, rawQuantity] = await Promise.all([
      productCard.getByTestId('inventory-item-name').innerText(),
      productCard.getByTestId('inventory-item-desc').innerText(),
      productCard.getByTestId('inventory-item-price').innerText(),
      productCard.getByTestId('item-quantity').innerText(),
    ]);

    const name = rawName.trim();
    const description = rawDescription.trim();
    if (!name) {
      throw new Error('Overview item product name must not be empty');
    }
    if (!description) {
      throw new Error(`Overview item description for "${name}" must not be empty`);
    }

    const priceCents = this.parseItemPriceToCents(rawPrice, name);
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

  private parseItemPriceToCents(priceText: string, productName: string): number {
    let priceCents: number;
    try {
      priceCents = parseCurrencyToCents(priceText);
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      throw new Error(
        `Invalid price for "${productName}": "${priceText}". ${error.message}`,
      );
    }

    if (priceCents <= 0) {
      throw new Error(`Invalid price for "${productName}": "${priceText}"`);
    }

    return priceCents;
  }

  private parseQuantity(quantityText: string, productName: string): number {
    const normalizedQuantity = quantityText.trim();
    if (!/^[1-9]\d*$/.test(normalizedQuantity)) {
      throw new Error(
        `Invalid quantity for "${productName}": "${quantityText}"`,
      );
    }

    const quantity = Number(normalizedQuantity);
    if (!Number.isSafeInteger(quantity)) {
      throw new Error(
        `Invalid quantity for "${productName}": "${quantityText}"`,
      );
    }

    return quantity;
  }

  private parseDisplayedAmountToCents(
    displayedText: string,
    expectedLabel: string,
  ): number {
    const normalizedText = displayedText.trim();
    if (!normalizedText.startsWith(expectedLabel)) {
      throw new Error(
        `Invalid displayed amount: expected label "${expectedLabel}" in "${displayedText}"`,
      );
    }

    const currencyText = normalizedText.slice(expectedLabel.length).trimStart();
    if (!currencyText.startsWith('$')) {
      throw new Error(
        `Invalid displayed amount: expected label "${expectedLabel}" followed by a dollar amount in "${displayedText}"`,
      );
    }

    let amountCents: number;
    try {
      amountCents = parseCurrencyToCents(currencyText);
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      throw new Error(
        `Invalid displayed amount for label "${expectedLabel}" in "${displayedText}": ${error.message}`,
      );
    }

    return amountCents;
  }
}
