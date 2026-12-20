import { expect } from '@playwright/test';
import { test } from '../fixtures/test-fixtures';
import { CartPage } from '../pages/CartPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { ProductsPage } from '../pages/ProductsPage';
import { products } from '../test-data/products';

const backpackDescription =
  'carry.allTheThings() with the sleek, streamlined Sly Pack that melds uncompromising style with unequaled laptop and tablet protection.';

test.describe('Product details and cart synchronization', { tag: '@regression' }, () => {
  test('TC_PD_002 - Add backpack from details and verify cross-page synchronization', async ({ authenticatedPage }) => {
    const productsPage = new ProductsPage(authenticatedPage);
    const productDetailsPage = new ProductDetailsPage(authenticatedPage);
    const cartPage = new CartPage(authenticatedPage);

    await expect(
      authenticatedPage,
      'TC_PD_002: the inventory page should load after authentication',
    ).toHaveURL(/\/inventory\.html$/);
    await expect(
      productsPage.productsTitle,
      'TC_PD_002: the inventory title should be visible',
    ).toHaveText('Products');
    await expect(
      productsPage.shoppingCartBadge,
      'TC_PD_002: the initial cart should be empty',
    ).toHaveCount(0);

    await productsPage.openProductDetails(products.backpack);

    await expect(
      authenticatedPage,
      'TC_PD_002: the backpack details URL should open',
    ).toHaveURL(/\/inventory-item\.html\?id=4$/);
    await expect(
      productDetailsPage.productName,
      'TC_PD_002: the details page should show the backpack name',
    ).toHaveText(products.backpack);
    await expect(
      productDetailsPage.productDescription,
      'TC_PD_002: the details page should show the backpack description',
    ).toHaveText(backpackDescription);
    await expect(
      productDetailsPage.productPrice,
      'TC_PD_002: the details page should show the backpack price',
    ).toHaveText('$29.99');
    await expect(
      productDetailsPage.productImage,
      'TC_PD_002: the backpack image should be visible',
    ).toBeVisible();
    await expect(
      productDetailsPage.addToCartButton,
      'TC_PD_002: Add to cart should be available on the details page',
    ).toBeVisible();
    await expect(
      productDetailsPage.addToCartButton,
      'TC_PD_002: Add to cart should be enabled on the details page',
    ).toBeEnabled();
    await expect(
      productDetailsPage.shoppingCartBadge,
      'TC_PD_002: the details page should start with an empty cart',
    ).toHaveCount(0);

    await productDetailsPage.addToCart();

    await expect(
      productDetailsPage.removeButton,
      'TC_PD_002: the details control should change to Remove after adding',
    ).toBeVisible();
    await expect(
      productDetailsPage.removeButton,
      'TC_PD_002: Remove should be enabled after adding the backpack',
    ).toBeEnabled();
    await expect(
      productDetailsPage.shoppingCartBadge,
      'TC_PD_002: the details cart badge should appear after adding',
    ).toBeVisible();
    await expect(
      productDetailsPage.shoppingCartBadge,
      'TC_PD_002: the details cart badge should show one backpack',
    ).toHaveText('1');

    await productDetailsPage.backToProducts();

    await expect(
      authenticatedPage,
      'TC_PD_002: Back to products should return to inventory',
    ).toHaveURL(/\/inventory\.html$/);
    await expect(
      productsPage.shoppingCartBadge,
      'TC_PD_002: the inventory cart badge should show one backpack',
    ).toHaveText('1');
    await expect(
      productsPage
        .getProductCard(products.backpack)
        .getByRole('button', { name: 'Remove', exact: true }),
      'TC_PD_002: the backpack inventory control should change to Remove',
    ).toBeVisible();

    await productsPage.openCart();

    await expect(
      cartPage.cartTitle,
      'TC_PD_002: the cart page title should be Your Cart',
    ).toHaveText('Your Cart');
    await expect(
      cartPage.cartItems,
      'TC_PD_002: the cart should contain exactly one row',
    ).toHaveCount(1);

    const cartItem = cartPage.getCartItem(products.backpack);
    await expect(
      cartItem,
      'TC_PD_002: the backpack should be present exactly once in the cart',
    ).toHaveCount(1);
    await expect(
      cartItem.getByTestId('inventory-item-name'),
      'TC_PD_002: the cart should show the backpack name',
    ).toHaveText(products.backpack);
    await expect(
      cartItem.getByTestId('inventory-item-desc'),
      'TC_PD_002: the cart should show the backpack description',
    ).toHaveText(backpackDescription);
    await expect(
      cartItem.getByTestId('inventory-item-price'),
      'TC_PD_002: the cart should show the backpack price',
    ).toHaveText('$29.99');
    await expect(
      cartItem.getByTestId('item-quantity'),
      'TC_PD_002: the cart should show a quantity of one',
    ).toHaveText('1');
    await expect(
      cartPage.shoppingCartBadge,
      'TC_PD_002: the cart badge should show one backpack',
    ).toHaveText('1');

    await cartPage.continueShopping();

    await expect(
      authenticatedPage,
      'TC_PD_002: Continue Shopping should return to inventory',
    ).toHaveURL(/\/inventory\.html$/);
    await expect(
      productsPage.shoppingCartBadge,
      'TC_PD_002: the cart badge should remain one after Continue Shopping',
    ).toHaveText('1');
    await expect(
      productsPage
        .getProductCard(products.backpack)
        .getByRole('button', { name: 'Remove', exact: true }),
      'TC_PD_002: the backpack should remain selected in inventory',
    ).toBeVisible();

    await productsPage.openProductDetails(products.backpack);

    await expect(
      authenticatedPage,
      'TC_PD_002: reopening the backpack should show its details page',
    ).toHaveURL(/\/inventory-item\.html\?id=4$/);
    await expect(
      productDetailsPage.removeButton,
      'TC_PD_002: the reopened details page should remain in selected state',
    ).toBeVisible();
    await expect(
      productDetailsPage.removeButton,
      'TC_PD_002: Remove should remain enabled on the reopened details page',
    ).toBeEnabled();
    await expect(
      productDetailsPage.shoppingCartBadge,
      'TC_PD_002: the reopened details page should retain the cart badge',
    ).toHaveText('1');

    await productDetailsPage.openCart();

    await expect(
      authenticatedPage,
      'TC_PD_002: revisiting the cart should open the cart page',
    ).toHaveURL(/\/cart\.html$/);
    await expect(
      cartPage.cartItems,
      'TC_PD_002: the cart should retain exactly one row',
    ).toHaveCount(1);
    await expect(
      cartPage.getCartItem(products.backpack),
      'TC_PD_002: the backpack should remain in the cart',
    ).toHaveCount(1);
    await expect
      .poll(
        () => cartPage.getProductQuantity(products.backpack),
        'TC_PD_002: the retained backpack quantity should remain one',
      )
      .toBe(1);
    await expect(
      cartPage.shoppingCartBadge,
      'TC_PD_002: the cart badge should remain one after revisiting',
    ).toHaveText('1');
  });
});
