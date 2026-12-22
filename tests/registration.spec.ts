import { expect, test } from '../fixtures/test';
import { log, logUser } from '../utils/log';
import { API_PATHS, waitForPost } from '../utils/network';

test.describe('Registration', () => {
  test('TC-010 a rejected registration shows an error and stays on signup', async ({
    page,
    signupPage,
    api,
    user,
  }) => {
    await api.mockRegistrationRejected();

    logUser(user);
    const registration = waitForPost(page, API_PATHS.registration);

    await signupPage.register(user);

    const status = (await registration).status();
    log(`registration (mocked): status=${status}`);
    expect(status).toBe(400);
    await expect(signupPage.registrationError).toBeVisible();
    await expect(page).toHaveURL(/\/signup\/autoswitchpt/);
    expect(api.registrationRequests).toHaveLength(1);

    const request = api.registrationRequests[0];
    expect(request.method()).toBe('POST');
    expect(request.url()).toContain(API_PATHS.registration);
    expect(request.postDataJSON().userDetails).toMatchObject({
      email: user.email,
      nickname: user.nickname,
      password: user.password,
      customerInformation: { country: user.countryCode ?? 'US', state: user.stateCode },
    });
  });
});
