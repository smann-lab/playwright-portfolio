import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from '../fixtures/test-fixtures';
import { CartPage } from '../pages/CartPage';
import { CheckoutInformationPage } from '../pages/CheckoutInformationPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { OrderConfirmationPage } from '../pages/OrderConfirmationPage';
import { ProductsPage } from '../pages/ProductsPage';
import { validCustomer } from '../test-data/customers';
import { products } from '../test-data/products';
import type { CartItem } from '../types/cart';
import { dollarsToCents } from '../utils/money';

const selectedProductNames = [products.backpack, products.bikeLight];

function toCents(amount: number): number {
  try {
    return dollarsToCents(amount);
  } catch (error) {
    if (!(error instanceof Error)) {
      throw error;
    }

    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error(`Invalid monetary amount: ${amount}`);
    }

    throw new Error(`Monetary amount exceeds safe integer precision: ${amount}`);
  }
}

function calculateSubtotalInCents(items: readonly CartItem[]): number {
  return items.reduce((subtotalCents, item) => {
    const priceCents = toCents(item.price);
    if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
      throw new Error(`Invalid quantity for "${item.name}": ${item.quantity}`);
    }

    const itemSubtotalCents = priceCents * item.quantity;
    const updatedSubtotalCents = subtotalCents + itemSubtotalCents;
    if (
      !Number.isSafeInteger(itemSubtotalCents) ||
      !Number.isSafeInteger(updatedSubtotalCents)
    ) {
      throw new Error('Expected subtotal exceeds safe integer precision');
    }

    return updatedSubtotalCents;
  }, 0);
}

function expectSelectedProducts(items: readonly CartItem[]): void {
  const names = items.map(({ name }) => name);

  expect(items).toHaveLength(selectedProductNames.length);
  expect(new Set(names).size).toBe(names.length);
  expect([...names].sort()).toEqual([...selectedProductNames].sort());
}

function expectItemsReconciled(
  cartItems: readonly CartItem[],
  overviewItems: readonly CartItem[],
): void {
  expectSelectedProducts(cartItems);
  expectSelectedProducts(overviewItems);

  const cartItemsByName = new Map(
    cartItems.map((item) => [item.name, item] as const),
  );
  const overviewItemsByName = new Map(
    overviewItems.map((item) => [item.name, item] as const),
  );

  expect([...overviewItemsByName.keys()].sort()).toEqual(
    [...cartItemsByName.keys()].sort(),
  );

  for (const productName of selectedProductNames) {
    const cartItem = cartItemsByName.get(productName);
    const overviewItem = overviewItemsByName.get(productName);
    expect(cartItem).toBeDefined();
    expect(overviewItem).toBeDefined();

    if (!cartItem || !overviewItem) {
      throw new Error(`Product "${productName}" is missing from a checkout page`);
    }

    expect({
      name: overviewItem.name,
      description: overviewItem.description,
      priceInCents: toCents(overviewItem.price),
      quantity: overviewItem.quantity,
    }).toEqual({
      name: cartItem.name,
      description: cartItem.description,
      priceInCents: toCents(cartItem.price),
      quantity: cartItem.quantity,
    });
  }
}

test.describe('Checkout', { tag: '@regression' }, () => {
  let productsPage: ProductsPage;
  let cartPage: CartPage;
  let checkoutInformationPage: CheckoutInformationPage;
  let checkoutOverviewPage: CheckoutOverviewPage;
  let orderConfirmationPage: OrderConfirmationPage;

  test.beforeEach(async ({ authenticatedPage }) => {
    productsPage = new ProductsPage(authenticatedPage);
    cartPage = new CartPage(authenticatedPage);
    checkoutInformationPage = new CheckoutInformationPage(authenticatedPage);
    checkoutOverviewPage = new CheckoutOverviewPage(authenticatedPage);
    orderConfirmationPage = new OrderConfirmationPage(authenticatedPage);

    await expect(authenticatedPage).toHaveURL(/\/inventory\.html$/);
    await expect(productsPage.productsTitle).toBeVisible();
    await expect(productsPage.productsTitle).toHaveText('Products');
  });

  async function prepareCheckoutInformation(page: Page): Promise<CartItem[]> {
    await productsPage.addProductToCart(products.backpack);
    await productsPage.addProductToCart(products.bikeLight);
    await productsPage.openCart();

    await expect(cartPage.cartTitle).toBeVisible();
    await expect(cartPage.cartTitle).toHaveText('Your Cart');
    await expect.poll(() => cartPage.getCartItems()).toHaveLength(2);
    const cartItems = await cartPage.getCartItems();
    expectSelectedProducts(cartItems);
    await expect(cartPage.shoppingCartBadge).toHaveText('2');

    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(checkoutInformationPage.title).toBeVisible();
    await expect(checkoutInformationPage.title).toHaveText(
      'Checkout: Your Information',
    );

    return cartItems;
  }

  async function submitValidCustomerInformation(page: Page): Promise<void> {
    await checkoutInformationPage.submitCustomerInformation(
      validCustomer.firstName,
      validCustomer.lastName,
      validCustomer.postalCode,
    );

    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(checkoutOverviewPage.title).toBeVisible();
    await expect(checkoutOverviewPage.title).toHaveText('Checkout: Overview');
  }

  async function finishOrderAndVerify(page: Page): Promise<void> {
    await checkoutOverviewPage.finishOrder();

    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(orderConfirmationPage.title).toBeVisible();
    await expect(orderConfirmationPage.title).toHaveText('Checkout: Complete!');
    await expect(orderConfirmationPage.completeHeader).toBeVisible();
    await expect(orderConfirmationPage.completeHeader).toHaveText(
      'Thank you for your order!',
    );
    await expect(orderConfirmationPage.completeText).toBeVisible();
    await expect(orderConfirmationPage.completeText).toHaveText(
      'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
    );
    await expect(orderConfirmationPage.ponyExpress).toBeVisible();
    await expect(orderConfirmationPage.ponyExpress).toHaveAttribute(
      'alt',
      'Pony Express',
    );
    await expect(orderConfirmationPage.backToProductsButton).toBeVisible();
    await expect(orderConfirmationPage.backToProductsButton).toBeEnabled();
    await expect(orderConfirmationPage.shoppingCartBadge).toHaveCount(0);
  }

  test('TC_CHK_001 - Verify Checkout Information page', async ({ page }) => {
    await prepareCheckoutInformation(page);

    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(checkoutInformationPage.title).toHaveText(
      'Checkout: Your Information',
    );

    for (const field of [
      checkoutInformationPage.firstName,
      checkoutInformationPage.lastName,
      checkoutInformationPage.postalCode,
    ]) {
      await expect(field).toBeVisible();
      await expect(field).toBeEnabled();
      await expect(field).toHaveValue('');
    }

    await expect(checkoutInformationPage.continueButton).toBeVisible();
    await expect(checkoutInformationPage.continueButton).toBeEnabled();
    await expect(checkoutInformationPage.cancelButton).toBeVisible();
    await expect(checkoutInformationPage.cancelButton).toBeEnabled();
  });

  test('TC_CHK_002 - Submit all fields empty', async ({ page }) => {
    await prepareCheckoutInformation(page);
    await checkoutInformationPage.submitCustomerInformation('', '', '');

    await expect(checkoutInformationPage.error).toBeVisible();
    await expect(checkoutInformationPage.error).toHaveText(
      'Error: First Name is required',
    );
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
  });

  test('TC_CHK_003 - Missing first name', async ({ page }) => {
    await prepareCheckoutInformation(page);
    await checkoutInformationPage.submitCustomerInformation(
      '',
      validCustomer.lastName,
      validCustomer.postalCode,
    );

    await expect(checkoutInformationPage.error).toBeVisible();
    await expect(checkoutInformationPage.error).toHaveText(
      'Error: First Name is required',
    );
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
  });

  test('TC_CHK_004 - Missing last name', async ({ page }) => {
    await prepareCheckoutInformation(page);
    await checkoutInformationPage.submitCustomerInformation(
      validCustomer.firstName,
      '',
      validCustomer.postalCode,
    );

    await expect(checkoutInformationPage.error).toBeVisible();
    await expect(checkoutInformationPage.error).toHaveText(
      'Error: Last Name is required',
    );
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
  });

  test('TC_CHK_005 - Missing postal code', async ({ page }) => {
    await prepareCheckoutInformation(page);
    await checkoutInformationPage.submitCustomerInformation(
      validCustomer.firstName,
      validCustomer.lastName,
      '',
    );

    await expect(checkoutInformationPage.error).toBeVisible();
    await expect(checkoutInformationPage.error).toHaveText(
      'Error: Postal Code is required',
    );
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
  });

  test('TC_CHK_006 - Submit valid customer information', async ({ page }) => {
    await prepareCheckoutInformation(page);
    await submitValidCustomerInformation(page);
  });

  test('TC_CHK_007 - Cancel Checkout Information', async ({ page }) => {
    await prepareCheckoutInformation(page);
    await checkoutInformationPage.cancelCheckout();

    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(cartPage.cartTitle).toBeVisible();
    await expect(cartPage.cartTitle).toHaveText('Your Cart');
    await expect.poll(() => cartPage.getCartItems()).toHaveLength(2);
    expectSelectedProducts(await cartPage.getCartItems());
    await expect(cartPage.shoppingCartBadge).toHaveText('2');
  });

  test('TC_CHK_008 - Cross-page product reconciliation', async ({ page }) => {
    const cartItems = await prepareCheckoutInformation(page);
    await submitValidCustomerInformation(page);

    await expect.poll(() => checkoutOverviewPage.getOverviewItems()).toHaveLength(
      2,
    );
    const overviewItems = await checkoutOverviewPage.getOverviewItems();
    expectItemsReconciled(cartItems, overviewItems);
  });

  test('TC_CHK_009 - Verify payment and shipping information', async ({
    page,
  }) => {
    await prepareCheckoutInformation(page);
    await submitValidCustomerInformation(page);

    await expect(checkoutOverviewPage.paymentInformationLabel).toBeVisible();
    await expect(checkoutOverviewPage.paymentInformationLabel).toHaveText(
      /\S+/,
    );
    await expect(checkoutOverviewPage.paymentInformationValue).toBeVisible();
    await expect(checkoutOverviewPage.paymentInformationValue).toHaveText(
      'SauceCard #31337',
    );
    await expect(checkoutOverviewPage.shippingInformationLabel).toBeVisible();
    await expect(checkoutOverviewPage.shippingInformationLabel).toHaveText(
      /\S+/,
    );
    await expect(checkoutOverviewPage.shippingInformationValue).toBeVisible();
    await expect(checkoutOverviewPage.shippingInformationValue).toHaveText(
      'Free Pony Express Delivery!',
    );
  });

  test('TC_CHK_010 - Validate displayed subtotal', async ({ page }) => {
    const cartItems = await prepareCheckoutInformation(page);
    await submitValidCustomerInformation(page);

    const expectedSubtotalCents = calculateSubtotalInCents(cartItems);
    const displayedSubtotalCents = toCents(
      await checkoutOverviewPage.getDisplayedSubtotal(),
    );
    const calculatedSubtotalCents = toCents(
      await checkoutOverviewPage.getCalculatedSubtotal(),
    );

    expect(displayedSubtotalCents).toBe(expectedSubtotalCents);
    expect(calculatedSubtotalCents).toBe(expectedSubtotalCents);
  });

  test('TC_CHK_011 - Validate tax and total arithmetic', async ({ page }) => {
    await prepareCheckoutInformation(page);
    await submitValidCustomerInformation(page);

    const subtotalCents = toCents(
      await checkoutOverviewPage.getDisplayedSubtotal(),
    );
    const taxCents = toCents(await checkoutOverviewPage.getDisplayedTax());
    const totalCents = toCents(await checkoutOverviewPage.getDisplayedTotal());

    expect(taxCents).toBeGreaterThanOrEqual(0);

    const calculatedTotalCents = subtotalCents + taxCents;
    expect(Number.isSafeInteger(calculatedTotalCents)).toBe(true);
    expect(calculatedTotalCents).toBe(totalCents);
  });

  test('TC_CHK_012 - Cancel Checkout Overview', async ({ page }) => {
    await prepareCheckoutInformation(page);
    await submitValidCustomerInformation(page);
    await checkoutOverviewPage.cancelCheckout();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(productsPage.productsTitle).toBeVisible();
    await expect(productsPage.productsTitle).toHaveText('Products');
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

  test(
    'TC_CHK_013 - Complete order and verify confirmation',
    { tag: '@e2e' },
    async ({ page }) => {
    await prepareCheckoutInformation(page);
    await submitValidCustomerInformation(page);
    await finishOrderAndVerify(page);
  });

  test(
    'TC_CHK_014 - Verify Back Home and cart reset',
    { tag: '@e2e' },
    async ({ page }) => {
    await prepareCheckoutInformation(page);
    await submitValidCustomerInformation(page);
    await finishOrderAndVerify(page);
    await orderConfirmationPage.backToProducts();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(productsPage.productsTitle).toBeVisible();
    await expect(productsPage.productsTitle).toHaveText('Products');
    await expect(productsPage.shoppingCartBadge).toHaveCount(0);
    for (const productName of selectedProductNames) {
      await expect(
        productsPage
          .getProductCard(productName)
          .getByRole('button', { name: 'Add to cart', exact: true }),
      ).toBeVisible();
    }

    await productsPage.openCart();
    await expect(cartPage.cartTitle).toBeVisible();
    await expect(cartPage.cartTitle).toHaveText('Your Cart');
    await expect(cartPage.cartItems).toHaveCount(0);
    await expect.poll(() => cartPage.getCartItems()).toHaveLength(0);
  });

  test(
    'TC_CHK_015 - End-to-end purchase journey',
    { tag: ['@smoke', '@e2e'] },
    async ({ page }) => {
    for (const productName of selectedProductNames) {
      await productsPage.addProductToCart(productName);
    }
    await expect(productsPage.shoppingCartBadge).toHaveText('2');
    await productsPage.openCart();

    await expect(cartPage.cartTitle).toHaveText('Your Cart');
    await expect.poll(() => cartPage.getCartItems()).toHaveLength(2);
    const cartItems = await cartPage.getCartItems();
    expectSelectedProducts(cartItems);
    await expect(cartPage.shoppingCartBadge).toHaveText('2');

    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await checkoutInformationPage.submitCustomerInformation(
      validCustomer.firstName,
      validCustomer.lastName,
      validCustomer.postalCode,
    );
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(checkoutOverviewPage.title).toHaveText('Checkout: Overview');

    await expect.poll(() => checkoutOverviewPage.getOverviewItems()).toHaveLength(
      2,
    );
    const overviewItems = await checkoutOverviewPage.getOverviewItems();
    expectItemsReconciled(cartItems, overviewItems);

    const expectedSubtotalCents = calculateSubtotalInCents(cartItems);
    const displayedSubtotalCents = toCents(
      await checkoutOverviewPage.getDisplayedSubtotal(),
    );
    const calculatedSubtotalCents = toCents(
      await checkoutOverviewPage.getCalculatedSubtotal(),
    );
    expect(displayedSubtotalCents).toBe(expectedSubtotalCents);
    expect(calculatedSubtotalCents).toBe(expectedSubtotalCents);

    const taxCents = toCents(await checkoutOverviewPage.getDisplayedTax());
    const totalCents = toCents(await checkoutOverviewPage.getDisplayedTotal());
    expect(taxCents).toBeGreaterThanOrEqual(0);
    const calculatedTotalCents = displayedSubtotalCents + taxCents;
    expect(Number.isSafeInteger(calculatedTotalCents)).toBe(true);
    expect(calculatedTotalCents).toBe(totalCents);

    await finishOrderAndVerify(page);
    await orderConfirmationPage.backToProducts();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(productsPage.productsTitle).toBeVisible();
    await expect(productsPage.productsTitle).toHaveText('Products');
    await expect(productsPage.shoppingCartBadge).toHaveCount(0);
    await productsPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(0);
    await expect.poll(() => cartPage.getCartItems()).toHaveLength(0);
  });
});
