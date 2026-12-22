import type { Page, Response } from '@playwright/test';

export const API_PATHS = {
  registration: '/v2/registration',
  otp: '/v2/auth/email-verification/otp',
  otpResend: '/v2/auth/email-verification/otp/resend',
};

/** Start this before the action that sends the request. */
export function waitForPost(page: Page, path: string): Promise<Response> {
  return page.waitForResponse(
    (response) => response.url().endsWith(path) && response.request().method() === 'POST',
  );
}
