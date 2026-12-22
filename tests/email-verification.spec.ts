import type { Page } from '@playwright/test';
import { expect, test } from '../fixtures/test';
import type { OtpPage } from '../pages/OtpPage';
import type { SignupPage } from '../pages/SignupPage';
import type { NewUser } from '../data/user';
import { log, logUser } from '../utils/log';
import { API_PATHS, waitForPost } from '../utils/network';
import type { TalkspaceApi } from '../utils/talkspaceApi';
import { MOCK_OTP_TOKEN, MOCK_RESENT_OTP_TOKEN, MOCK_USER_ID } from '../utils/talkspaceApi';

const CODE = '123456';
const OTP_SCREEN_TIMEOUT_MS = 20_000;
const VERIFIED_LOGIN_URL =
  'https://app.canary.talkspace.com/login#firstEmailVerification=true&tlt=mock-token';

async function registerAndOpenOtpScreen(
  page: Page,
  signupPage: SignupPage,
  otpPage: OtpPage,
  api: TalkspaceApi,
  user: NewUser,
) {
  logUser(user);
  await api.mockRegistrationSuccess(user.email);
  const registration = waitForPost(page, API_PATHS.registration);

  await signupPage.register(user);

  const status = (await registration).status();
  log(`registration (mocked): status=${status}`);
  expect(status).toBe(201);
  // With a userID, the app waits 2 seconds for tracking before it opens the OTP screen.
  await expect(otpPage.sentTo(user.email)).toBeVisible({ timeout: OTP_SCREEN_TIMEOUT_MS });
  await expect(otpPage.codeInputs).toHaveCount(6);
}

test.describe('Email verification (OTP), mocked', () => {
  test('TC-009 registers and verifies the account with a valid code', async ({
    page,
    signupPage,
    otpPage,
    api,
    user,
  }) => {
    await registerAndOpenOtpScreen(page, signupPage, otpPage, api, user);
    // A stub login page stops the app from using the mock token and rewriting the URL.
    await page.route('**/login', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Login stub</h1>' }),
    );
    await api.mockOtpAccepted(VERIFIED_LOGIN_URL);
    const verification = waitForPost(page, API_PATHS.otp);

    await otpPage.enterCode(CODE);

    const status = (await verification).status();
    log(`verification (mocked): status=${status} code=${CODE}`);
    expect(status).toBe(200);
    expect(api.otpRequests[0].postDataJSON()).toEqual({
      email: user.email,
      otpKey: CODE,
      otpToken: MOCK_OTP_TOKEN,
    });
    // The app waits about 4 seconds on a success screen before it redirects.
    await expect(page).toHaveURL(/\/login#firstEmailVerification=true/, { timeout: 15_000 });
    log('redirected to login with firstEmailVerification=true');
  });

  test('TC-012 an invalid code shows an error and does not verify', async ({
    page,
    signupPage,
    otpPage,
    api,
    user,
  }) => {
    await registerAndOpenOtpScreen(page, signupPage, otpPage, api, user);
    await api.mockOtpRejected();
    const verification = waitForPost(page, API_PATHS.otp);

    await otpPage.enterCode('000000');

    const status = (await verification).status();
    log(`verification (mocked) with code 000000: status=${status}`);
    expect(status).toBe(401);
    await expect(otpPage.error).toBeVisible();
    await expect(page).toHaveURL(/\/email-verification\/otp/);
  });

  test('TC-013 a resent code uses the new token and verifies the account', async ({
    page,
    signupPage,
    otpPage,
    api,
    user,
  }) => {
    await registerAndOpenOtpScreen(page, signupPage, otpPage, api, user);
    await api.mockResendAccepted();
    const resend = waitForPost(page, API_PATHS.otpResend);

    await otpPage.resendCode();

    const resendStatus = (await resend).status();
    log(`resend (mocked): status=${resendStatus}`);
    expect(resendStatus).toBe(200);
    expect(api.resendRequests[0].postDataJSON()).toEqual({
      userID: MOCK_USER_ID,
      email: user.email,
      otpToken: MOCK_OTP_TOKEN,
    });

    await page.route('**/login', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Login stub</h1>' }),
    );
    await api.mockOtpAccepted(VERIFIED_LOGIN_URL);
    await otpPage.enterCode(CODE);

    await expect(page).toHaveURL(/\/login#firstEmailVerification=true/, { timeout: 15_000 });
    expect(api.otpRequests[0].postDataJSON()).toMatchObject({ otpToken: MOCK_RESENT_OTP_TOKEN });
    log('verified with the token from the resend response');
  });
});
