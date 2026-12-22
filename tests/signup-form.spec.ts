import { buildUser } from '../data/user';
import { expect, test } from '../fixtures/test';
import { SignupPage } from '../pages/SignupPage';
import { log, logUser } from '../utils/log';

test.describe('Signup form', () => {
  test('TC-001 shows all fields and the submit button', async ({ page }) => {
    const signupPage = new SignupPage(page);

    const response = await signupPage.goto();

    log(`page load: status=${response?.status()} url=${response?.url()}`);
    expect(response?.status()).toBe(200);
    await expect(signupPage.heading).toBeVisible();
    await expect(signupPage.email).toBeVisible();
    await expect(signupPage.password).toBeVisible();
    await expect(signupPage.nickname).toBeVisible();
    await expect(signupPage.country).toContainText('United States');
    await expect(signupPage.state).toBeVisible();
    await expect(signupPage.submitButton).toBeEnabled();
  });

  test('TC-002 empty submit shows required errors', async ({ signupPage, api }) => {
    await signupPage.submit();
    log('submitted an empty form');

    await expect(signupPage.stateError).toBeVisible();
    await expect(signupPage.email).toHaveAttribute('aria-invalid', 'true');
    await expect(signupPage.password).toHaveAttribute('aria-invalid', 'true');
    await expect(signupPage.nickname).toHaveAttribute('aria-invalid', 'true');
    expect(api.registrationRequests).toHaveLength(0);
    log('no registration request was sent');
  });

  test('TC-003 rejects a 7-character password', async ({ signupPage, api }) => {
    const user = buildUser({ password: 'Qa-1234' });
    logUser(user);

    await signupPage.register(user);

    await expect(signupPage.passwordError).toBeVisible();
    expect(api.registrationRequests).toHaveLength(0);
    log('no registration request was sent');
  });

  test('TC-004 rejects a 1-character nickname', async ({ signupPage, api }) => {
    const user = buildUser({ nickname: 'q' });
    logUser(user);

    await signupPage.register(user);

    await expect(signupPage.nicknameError).toBeVisible();
    expect(api.registrationRequests).toHaveLength(0);
    log('no registration request was sent');
  });

  test('TC-005 rejects an invalid email format', async ({ signupPage, api }) => {
    const user = buildUser({ email: 'qa@nodomain' });
    logUser(user);

    await signupPage.register(user);

    await expect(signupPage.emailError).toBeVisible();
    await expect(signupPage.email).toHaveAttribute('aria-invalid', 'true');
    expect(api.registrationRequests).toHaveLength(0);
    log('no registration request was sent');
  });

  test('TC-007 blocks signup without a state', async ({ signupPage, api }) => {
    const user = buildUser({ state: undefined, stateCode: undefined });
    logUser(user);

    await signupPage.register(user);

    await expect(signupPage.stateError).toBeVisible();
    expect(api.registrationRequests).toHaveLength(0);
    log('no registration request was sent');
  });
});
