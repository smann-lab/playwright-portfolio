import { expect } from '@playwright/test';
import { environment } from '../config/environment';
import { test } from '../fixtures/test-fixtures';
import { CartPage } from '../pages/CartPage';
import { ProductsPage } from '../pages/ProductsPage';
import { products } from '../test-data/products';
import type { CartItem } from '../types/cart';
import { dollarsToCents, parseCurrencyToCents } from '../utils/money';

const selectedProductNames = [products.backpack, products.bikeLight];

async function capturePricesInCents(
  productsPage: ProductsPage,
  productNames: readonly string[],
): Promise<Map<string, number>> {
  const entries = await Promise.all(
    productNames.map(async (productName): Promise<[string, number]> => {
      const priceText = await productsPage
        .getProductCard(productName)
        .getByTestId('inventory-item-price')
        .innerText();

      return [productName, parsePriceInCents(priceText, productName)];
    }),
  );

  return new Map(entries);
}

function parsePriceInCents(priceText: string, productName: string): number {
  let priceCents: number;
  try {
    priceCents = parseCurrencyToCents(priceText);
  } catch (error) {
    if (!(error instanceof Error)) {
      throw error;
    }

    throw new Error(
      `Invalid displayed product price for "${productName}": "${priceText}". ${error.message}`,
    );
  }

  if (priceCents <= 0) {
    throw new Error(
      `Invalid displayed product price for "${productName}": "${priceText}"`,
    );
  }

  return priceCents;
}

test.describe('Shopping cart', { tag: '@regression' }, () => {
  let productsPage: ProductsPage;
  let cartPage: CartPage;

  test.beforeEach(async ({ authenticatedPage }) => {
    productsPage = new ProductsPage(authenticatedPage);
    cartPage = new CartPage(authenticatedPage);

    await expect(productsPage.productsTitle).toBeVisible();
    await expect(productsPage.productsTitle).toHaveText('Products');
    await expect(productsPage.productCards).toHaveCount(6);
  });

  test(
    'TC_CART_001 - Verify cart contents',
    { tag: '@smoke' },
    async () => {
    await productsPage.addProductToCart(products.backpack);
    await productsPage.addProductToCart(products.bikeLight);
    await productsPage.openCart();

    await expect(cartPage.cartTitle).toBeVisible();
    await expect(cartPage.cartTitle).toHaveText('Your Cart');
    await expect(cartPage.cartList).toBeVisible();
    await expect(cartPage.cartItems).toHaveCount(2);

    for (const productName of selectedProductNames) {
      const cartItem = cartPage.getCartItem(productName);
      await expect(cartItem).toHaveCount(1);
      await expect(cartItem.getByTestId('inventory-item-name')).toHaveText(
        productName,
      );
    }

    await expect(cartPage.shoppingCartBadge).toBeVisible();
    await expect(cartPage.shoppingCartBadge).toHaveText('2');
  });

  test('TC_CART_002 - Cross-page price validation', async () => {
    const productPricesInCents = await capturePricesInCents(
      productsPage,
      selectedProductNames,
    );

    await productsPage.addProductToCart(products.backpack);
    await productsPage.addProductToCart(products.bikeLight);
    await productsPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(2);

    const cartItems = await cartPage.getCartItems();
    expect(cartItems).toHaveLength(selectedProductNames.length);

    const cartItemsByName = new Map<string, CartItem[]>();
    for (const cartItem of cartItems) {
      const matchingItems = cartItemsByName.get(cartItem.name) ?? [];
      matchingItems.push(cartItem);
      cartItemsByName.set(cartItem.name, matchingItems);
    }

    expect([...cartItemsByName.keys()].sort()).toEqual(
      [...selectedProductNames].sort(),
    );

    for (const productName of selectedProductNames) {
      const matchingItems = cartItemsByName.get(productName) ?? [];
      expect(matchingItems).toHaveLength(1);

      const cartItem = matchingItems[0];
      const productPriceInCents = productPricesInCents.get(productName);
      if (!cartItem || productPriceInCents === undefined) {
        throw new Error(
          `Missing cart item or captured price for "${productName}"`,
        );
      }

      expect(dollarsToCents(cartItem.price)).toBe(productPriceInCents);
    }
  });

  test('TC_CART_003 - Verify quantities and calculated subtotal', async () => {
    const productPricesInCents = await capturePricesInCents(
      productsPage,
      selectedProductNames,
    );

    await productsPage.addProductToCart(products.backpack);
    await productsPage.addProductToCart(products.bikeLight);
    await productsPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(2);

    const expectedQuantity = 1;
    for (const productName of selectedProductNames) {
      await expect
        .poll(() => cartPage.getProductQuantity(productName))
        .toBe(expectedQuantity);
    }

    const expectedSubtotalCents = selectedProductNames.reduce(
      (subtotalCents, productName) => {
        const priceCents = productPricesInCents.get(productName);
        if (priceCents === undefined) {
          throw new Error(`Missing captured price for "${productName}"`);
        }
        return subtotalCents + priceCents * expectedQuantity;
      },
      0,
    );
    const actualSubtotalCents = dollarsToCents(
      await cartPage.getCartSubtotal(),
    );

    expect(actualSubtotalCents).toBe(expectedSubtotalCents);
  });

  test('TC_CART_004 - Remove one product', async () => {
    await productsPage.addProductToCart(products.backpack);
    await productsPage.addProductToCart(products.bikeLight);
    await productsPage.openCart();

    await cartPage.removeProduct(products.bikeLight);

    await expect(cartPage.cartItems).toHaveCount(1);
    await expect(cartPage.getCartItem(products.backpack)).toHaveCount(1);
    await expect(cartPage.getCartItem(products.bikeLight)).toHaveCount(0);
    await expect(cartPage.shoppingCartBadge).toBeVisible();
    await expect(cartPage.shoppingCartBadge).toHaveText('1');
  });

  test('TC_CART_005 - Remove all products', async () => {
    await productsPage.addProductToCart(products.backpack);
    await productsPage.addProductToCart(products.bikeLight);

    await productsPage.openCart();

    await cartPage.removeProduct(products.backpack);
    await cartPage.removeProduct(products.bikeLight);

    await expect(cartPage.cartItems).toHaveCount(0);
    await expect(cartPage.shoppingCartBadge).toHaveCount(0);
    expect(await cartPage.getCartItems()).toEqual([]);
    expect(await cartPage.getCartSubtotal()).toBe(0);
  });

  test('TC_CART_006 - Continue shopping', async ({ page }) => {
    await productsPage.addProductToCart(products.backpack);
    await productsPage.openCart();

    await cartPage.continueShopping();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(productsPage.productsTitle).toBeVisible();
    await expect(productsPage.productsTitle).toHaveText('Products');
    await expect(productsPage.shoppingCartBadge).toBeVisible();
    await expect(productsPage.shoppingCartBadge).toHaveText('1');
    await expect(
      productsPage
        .getProductCard(products.backpack)
        .getByRole('button', { name: 'Remove', exact: true }),
    ).toBeVisible();
  });

  test('TC_CART_007 - Proceed to checkout', async ({ page }) => {
    await productsPage.addProductToCart(products.backpack);
    await productsPage.openCart();

    await expect(cartPage.checkoutButton).toBeVisible();
    await expect(cartPage.checkoutButton).toBeEnabled();
    await cartPage.proceedToCheckout();

    await expect(page).toHaveURL(
      new URL('/checkout-step-one.html', environment.baseURL).toString(),
    );
    const checkoutTitle = page.getByTestId('title');
    await expect(checkoutTitle).toBeVisible();
    await expect(checkoutTitle).toHaveText('Checkout: Your Information');
  });

  test(
    'TC_CART_008 - Verify cart contents persist after page refresh',
    async ({ authenticatedPage }) => {
      await productsPage.addProductToCart(products.backpack);
      await productsPage.addProductToCart(products.bikeLight);
      await productsPage.openCart();

      await expect(
        cartPage.cartItems,
        'Cart should contain both selected products before refresh',
      ).toHaveCount(2);
      const cartItemsBeforeRefresh = await cartPage.getCartItems();
      expect(
        cartItemsBeforeRefresh.map(({ name }) => name).sort(),
        'Cart should contain the backpack and bike light before refresh',
      ).toEqual([...selectedProductNames].sort());
      await expect(
        cartPage.shoppingCartBadge,
        'Cart badge should show two selected products before refresh',
      ).toHaveText('2');

      await authenticatedPage.reload();

      await expect(
        cartPage.cartTitle,
        'Cart page should be ready after refresh',
      ).toBeVisible();
      await expect(
        cartPage.cartList,
        'Cart list should be visible after refresh',
      ).toBeVisible();
      await expect(
        cartPage.cartItems,
        'Cart should still contain both selected products after refresh',
      ).toHaveCount(2);

      const cartItemsAfterRefresh = await cartPage.getCartItems();
      const sortedCartItemsBeforeRefresh = [...cartItemsBeforeRefresh].sort(
        (first, second) => first.name.localeCompare(second.name),
      );
      const sortedCartItemsAfterRefresh = [...cartItemsAfterRefresh].sort(
        (first, second) => first.name.localeCompare(second.name),
      );
      expect(
        sortedCartItemsAfterRefresh,
        'Cart names, descriptions, prices, and quantities should persist after refresh',
      ).toEqual(sortedCartItemsBeforeRefresh);
      await expect(
        cartPage.shoppingCartBadge,
        'Cart badge should still show two selected products after refresh',
      ).toHaveText('2');
    },
  );
});
