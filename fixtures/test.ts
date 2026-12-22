import { test as base } from '@playwright/test';
import { buildUser, type NewUser } from '../data/user';
import { OtpPage } from '../pages/OtpPage';
import { SignupPage } from '../pages/SignupPage';
import { TalkspaceApi } from '../utils/talkspaceApi';

interface Fixtures {
  api: TalkspaceApi;
  user: NewUser;
  signupPage: SignupPage;
  otpPage: OtpPage;
}

export const test = base.extend<Fixtures>({
  api: [
    async ({ page, baseURL }, use) => {
      const api = new TalkspaceApi(page, new URL(baseURL!).origin);
      await api.blockWrites();
      await use(api);
    },
    { auto: true },
  ],
  // Playwright requires the destructuring pattern, even when it is empty.
  // eslint-disable-next-line no-empty-pattern
  user: async ({}, use) => {
    await use(buildUser());
  },
  signupPage: async ({ page }, use) => {
    const signupPage = new SignupPage(page);
    await signupPage.goto();
    await use(signupPage);
  },
  otpPage: async ({ page }, use) => {
    await use(new OtpPage(page));
  },
});

export { expect } from '@playwright/test';
