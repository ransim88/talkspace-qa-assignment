import type { Locator, Page } from '@playwright/test';

export class OtpPage {
  readonly codeInputs: Locator;
  readonly error: Locator;
  readonly resendButton: Locator;

  constructor(private readonly page: Page) {
    this.codeInputs = page.getByRole('textbox', { name: /Input verification code/ });
    this.error = page.getByText('Error validating OTP', { exact: true });
    this.resendButton = page.getByRole('button', { name: 'Resend code' });
  }

  sentTo(email: string): Locator {
    return this.page.getByText(`We sent a one-time code to ${email}`);
  }

  async resendCode(): Promise<void> {
    await this.resendButton.click();
  }

  /** The app submits the code on the last digit. There is no submit button. */
  async enterCode(code: string): Promise<void> {
    await this.codeInputs.first().click();
    await this.page.keyboard.type(code);
  }
}
