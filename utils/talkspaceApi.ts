import type { Page, Request, Route } from '@playwright/test';

const REGISTRATION = '**/v2/registration';
const EMAIL_OTP = '**/v2/auth/email-verification/otp';
const EMAIL_OTP_RESEND = '**/v2/auth/email-verification/otp/resend';

export const MOCK_USER_ID = 123456;
export const MOCK_OTP_TOKEN = 'mock-otp-token';
export const MOCK_RESENT_OTP_TOKEN = 'mock-resent-otp-token';

interface MockResponse {
  status: number;
  body: string;
}

/**
 * Network control for the Talkspace backend.
 * No write request reaches Talkspace. The tests answer the signup and OTP calls themselves.
 */
export class TalkspaceApi {
  readonly registrationRequests: Request[] = [];
  readonly otpRequests: Request[] = [];
  readonly resendRequests: Request[] = [];

  constructor(
    private readonly page: Page,
    private readonly appOrigin: string,
  ) {}

  async blockWrites(): Promise<void> {
    await this.page.route(/^https:\/\/[^/]*talkspace\.com\//, (route) =>
      ['GET', 'OPTIONS'].includes(route.request().method()) ? route.continue() : route.abort(),
    );
    // Records and blocks signup attempts, also in tests that expect none.
    await this.page.route(REGISTRATION, (route) => {
      this.registrationRequests.push(route.request());
      return route.abort();
    });
  }

  /** Status and fields match a real registration response seen on canary. */
  async mockRegistrationSuccess(email: string): Promise<void> {
    const query = new URLSearchParams({
      email,
      token: fakeJwt({ userID: MOCK_USER_ID }),
      otpToken: MOCK_OTP_TOKEN,
    });
    const redirectURL = `${this.appOrigin}/email-verification/otp?${query}`;
    await this.mock(REGISTRATION, this.registrationRequests, {
      status: 201,
      body: JSON.stringify({ userID: MOCK_USER_ID, redirectURL }),
    });
  }

  /** The real error body is unknown, so the body is empty JSON. A real duplicate email returns 201, not 400. */
  async mockRegistrationRejected(): Promise<void> {
    await this.mock(REGISTRATION, this.registrationRequests, { status: 400, body: '{}' });
  }

  /** The app redirects to this login URL after a valid code. */
  get verifiedLoginUrl(): string {
    return `${this.appOrigin}/login#firstEmailVerification=true&tlt=mock-token`;
  }

  async mockOtpAccepted(): Promise<void> {
    const redirectUrl = this.verifiedLoginUrl;
    await this.mock(EMAIL_OTP, this.otpRequests, {
      status: 200,
      body: JSON.stringify({ data: { redirectUrl } }),
    });
  }

  async mockOtpRejected(): Promise<void> {
    await this.mock(EMAIL_OTP, this.otpRequests, { status: 401, body: '' });
  }

  async mockResendAccepted(): Promise<void> {
    await this.mock(EMAIL_OTP_RESEND, this.resendRequests, {
      status: 200,
      body: JSON.stringify({ data: { otpToken: MOCK_RESENT_OTP_TOKEN } }),
    });
  }

  /** A stub login page stops the app from using the mock token and rewriting the URL. */
  async stubLoginPage(): Promise<void> {
    await this.page.route('**/login', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Login stub</h1>' }),
    );
  }

  private async mock(url: string, log: Request[], response: MockResponse): Promise<void> {
    await this.page.route(url, (route: Route) => {
      log.push(route.request());
      return route.fulfill({
        ...response,
        contentType: 'application/json',
        headers: {
          'access-control-allow-origin': this.appOrigin,
          'access-control-allow-credentials': 'true',
        },
      });
    });
  }
}

/** The app reads the user ID from the token payload. It does not check the signature. */
function fakeJwt(payload: object): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${encode({ alg: 'none' })}.${encode(payload)}.signature`;
}
