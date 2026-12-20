import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

export class CheckoutInformationPage {
  readonly title: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly error: Locator;
  readonly errorButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.error = page.getByTestId('error');
    this.errorButton = page.getByTestId('error-button');
  }

  async fillCustomerInformation(
    firstName: string,
    lastName: string,
    postalCode: string,
  ): Promise<void> {
    await this.firstName.fill(firstName);
    await this.lastName.fill(lastName);
    await this.postalCode.fill(postalCode);

    await expect(
      this.firstName,
      'First name field should match the supplied value',
    ).toHaveValue(firstName);
    await expect(
      this.lastName,
      'Last name field should match the supplied value',
    ).toHaveValue(lastName);
    await expect(
      this.postalCode,
      'Postal code field should match the supplied value',
    ).toHaveValue(postalCode);
  }

  async continueToOverview(): Promise<void> {
    await this.continueButton.click();
  }

  async submitCustomerInformation(
    firstName: string,
    lastName: string,
    postalCode: string,
  ): Promise<void> {
    await this.fillCustomerInformation(firstName, lastName, postalCode);
    await this.continueToOverview();
  }

  async cancelCheckout(): Promise<void> {
    await this.cancelButton.click();
  }

  async dismissError(): Promise<void> {
    await this.errorButton.click();
  }
}
