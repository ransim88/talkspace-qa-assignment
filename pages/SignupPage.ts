import type { Locator, Page, Response } from '@playwright/test';
import type { NewUser } from '../data/user';

export class SignupPage {
  readonly heading: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly nickname: Locator;
  readonly country: Locator;
  readonly state: Locator;
  readonly submitButton: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;
  readonly nicknameError: Locator;
  readonly stateError: Locator;
  readonly registrationError: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Create your account' });
    this.email = page.getByRole('textbox', { name: 'Email' });
    this.password = page.getByRole('textbox', { name: 'Password' });
    this.nickname = page.getByRole('textbox', { name: 'Nickname' });
    this.country = page.getByTestId('countryDropdown');
    this.state = page.getByRole('textbox', { name: 'State' });
    this.submitButton = page.getByRole('button', { name: 'Create account' });
    this.emailError = page.getByText('Please enter an email.');
    this.passwordError = page.getByText('Password must be at least 8 characters.');
    this.nicknameError = page.getByText('Must be at least 2 characters.');
    this.stateError = page.getByText('Please select a state.');
    this.registrationError = page.getByText('There was an error while registering.');
  }

  async goto(): Promise<Response | null> {
    return this.page.goto('/signup/autoswitchpt');
  }

  /** The dropdown options have no ARIA role, so they are located by text. */
  async selectCountry(name: string): Promise<void> {
    await this.country.click();
    await this.page.getByText(name, { exact: true }).click();
  }

  async selectState(name: string): Promise<void> {
    await this.state.click();
    await this.page.getByText(name, { exact: true }).click();
  }

  async fill(user: NewUser): Promise<void> {
    await this.email.fill(user.email);
    await this.password.fill(user.password);
    await this.nickname.fill(user.nickname);
    if (user.country) await this.selectCountry(user.country);
    if (user.state) await this.selectState(user.state);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async register(user: NewUser): Promise<void> {
    await this.fill(user);
    await this.submit();
  }
}
