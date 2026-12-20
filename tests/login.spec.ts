import { expect, test } from '@playwright/test';
import { environment } from '../config/environment';
import { LoginPage } from '../pages/LoginPage';
import { users } from '../test-data/users';

test.describe('Login', { tag: '@regression' }, () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
  });

  test(
    'TC_LOGIN_001 - Successful login',
    { tag: '@smoke' },
    async ({ page }) => {
    const user = users.standard;
    await loginPage.navigate();
    await loginPage.login(user.username, user.password);

    await expect(page).toHaveURL(/\/inventory\.html$/);
    const productsTitle = page.getByTestId('title');
    await expect(productsTitle).toBeVisible();
    await expect(productsTitle).toHaveText('Products');
  });

  test('TC_LOGIN_002 - Empty credentials', async ({ page }) => {
    await loginPage.navigate();
    await loginPage.login('', '');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(
      'Epic sadface: Username is required',
    );
    await expect(page).toHaveURL(new URL('/', environment.baseURL).toString());
  });

  test('TC_LOGIN_003 - Missing password', async ({ page }) => {
    const user = users.standard;
    await loginPage.navigate();
    await loginPage.login(user.username, '');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(
      'Epic sadface: Password is required',
    );
    await expect(page).toHaveURL(new URL('/', environment.baseURL).toString());
  });

  test('TC_LOGIN_004 - Invalid credentials', async ({ page }) => {
    await loginPage.navigate();
    await loginPage.login('invalid_user', 'wrong_password');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(
      'Epic sadface: Username and password do not match any user in this service',
    );
    await expect(page).toHaveURL(new URL('/', environment.baseURL).toString());
  });

  test('TC_LOGIN_005 - Locked account', async ({ page }) => {
    const user = users.lockedOut;
    await loginPage.navigate();
    await loginPage.login(user.username, user.password);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(
      'Epic sadface: Sorry, this user has been locked out.',
    );
    await expect(page).toHaveURL(new URL('/', environment.baseURL).toString());
  });
});
