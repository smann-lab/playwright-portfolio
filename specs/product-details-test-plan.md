# Product Details and Cart Synchronization Test Plan

## Application Overview

Revised after live manual Playwright MCP validation using the standard SauceDemo account. Observations below are from the running application; statements labeled as requirements/assumptions are not inferred merely from observations.

## Test Scenarios

### 1. Product Details and Cart Synchronization

**Seed:** `tests/seed.spec.ts`

#### 1.1. P1 - Navigate from inventory to backpack details and back with cart state intact

**File:** `tests/product-details/TC_PD_001.spec.ts`

**Steps:**
  1. Sign in with standard_user / secret_sauce, confirm inventory loads, and confirm cart is empty.
    - expect: Observed: login succeeds and navigates to /inventory.html.
    - expect: Observed: the header shows Cart, empty and the backpack card shows Add to cart.
  2. From the inventory page, record the Sauce Labs Backpack name, description, price, image, and open the product name or image.
    - expect: Observed: opening the backpack name navigates to /inventory-item.html?id=4.
    - expect: Observed: details show Sauce Labs Backpack; carry.allTheThings() with the sleek, streamlined Sly Pack that melds uncompromising style with unequaled laptop and tablet protection.; $29.99; and the backpack image.
    - expect: Assumed business requirement, not independently proven by this flow: the details image and text correspond to the same selected inventory item.
  3. Select Back to products.
    - expect: Observed: navigation returns to /inventory.html.
    - expect: Observed: cart remains empty, backpack remains Add to cart, and the backpack details link remains available.
    - expect: Assumed business requirement, not necessary to infer from the observed flow: navigation itself should not alter cart state.

#### 1.2. P1 - Add backpack from details and verify cross-page synchronization

**File:** `tests/product-details/TC_PD_002.spec.ts`

**Steps:**
  1. Start from a fresh standard_user session and reopen the Sauce Labs Backpack details page.
    - expect: Observed: details load for the backpack and the cart header says Cart, empty.
    - expect: Observed: details show Add to cart.
  2. Select Add to cart on the details page.
    - expect: Observed: details control changes to Remove.
    - expect: Observed: cart header changes to Cart, 1 items and shows badge 1.
  3. Select Back to products and inspect inventory, then open the cart.
    - expect: Observed: inventory shows the backpack Remove control and cart badge 1.
    - expect: Observed: cart contains exactly one backpack, quantity 1, matching description and $29.99, plus a Remove control.
    - expect: Assumed business requirement: inventory, details, and cart represent one shared selected state rather than independent page-local states.
  4. Return to inventory using Continue Shopping, reopen backpack details, and then revisit the cart.
    - expect: Observed: cart badge remains 1 in inventory and details.
    - expect: Observed: details button remains Remove.
    - expect: Observed: cart remains quantity 1 for the backpack.
    - expect: No unexpected behavior was observed.

#### 1.3. P2 - Remove backpack in cart and verify unselected state across pages

**File:** `tests/product-details/TC_PD_003.spec.ts`

**Steps:**
  1. With one backpack in the cart, open the cart and select Remove.
    - expect: Observed: backpack line is removed immediately.
    - expect: Observed: cart header becomes Cart, empty.
    - expect: Observed: cart has no product rows and no product quantity/description/price remains.
    - expect: Assumed business requirement: Remove should remove exactly the selected cart item and update all cart-derived UI.
  2. Select Continue Shopping and inspect inventory.
    - expect: Observed: inventory cart header becomes Cart, empty.
    - expect: Observed: backpack control changes back to Add to cart.
    - expect: Observed: no badge or numeric 1 remains.
  3. Reopen the backpack details page, inspect its control, and return to the cart.
    - expect: Observed: details cart header is Cart, empty.
    - expect: Observed: details button is Add to cart.
    - expect: Observed: revisiting the cart shows an empty cart with Cart, empty and no backpack row.
    - expect: No unexpected behavior was observed.
