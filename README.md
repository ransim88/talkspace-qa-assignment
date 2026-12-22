# Talkspace signup tests

Playwright + TypeScript tests for signup and email verification on `/signup/autoswitchpt`.

## Run

Requires Node.js 20 or later.

```sh
npm ci
npx playwright install chromium
npm test           # all tests
npm run report     # open the HTML report
npm run typecheck
npm run lint
```

To watch the browser, run `npx playwright test --ui` or `npx playwright test --headed`.

No credentials are needed. `BASE_URL` changes the app under test.

## Documents

- [docs/test-plan.md](docs/test-plan.md): cases, status codes, what is not automated.
- [docs/page-review.md](docs/page-review.md): what the page and the API do, and the findings.
- [docs/prompts.md](docs/prompts.md): the AI prompts and how the output was checked.
- [docs/ai-reflection.md](docs/ai-reflection.md): Part 2, the AI use reflection.
- [docs/skills/](docs/skills/): the skills used to build the project.

## CI

[.github/workflows/playwright.yml](.github/workflows/playwright.yml) runs on every push to `main`, on pull requests and on manual start. It runs the type check, lint and all tests in Chromium. It uploads the HTML report as the `playwright-report` artifact. In CI the config sets 1 worker and 2 retries.

## Tests

| Spec | Cases |
|---|---|
| [signup-form.spec.ts](tests/signup-form.spec.ts) | TC-001 to TC-005, TC-007: form display and validation |
| [registration.spec.ts](tests/registration.spec.ts) | TC-010 rejected registration (request body and error UI) |
| [email-verification.spec.ts](tests/email-verification.spec.ts) | TC-009 valid OTP, TC-012 invalid OTP, TC-013 resend |

The full plan is in [docs/test-plan.md](docs/test-plan.md). The AI prompts are in [docs/prompts.md](docs/prompts.md).

## Architecture

The page is the real canary app. The tests answer the signup and OTP calls with `page.route()`. They never create accounts and never send email.

| Call | Mock | Cases |
|---|---|---|
| `POST /v2/registration` | `201` with `userID` and a `redirectURL` to the OTP screen, or `400` | TC-009, 010, 012, 013 |
| `POST /v2/auth/email-verification/otp` | `200` with `data.redirectUrl`, or `401` with an empty body | TC-009, 012, 013 |
| `POST /v2/auth/email-verification/otp/resend` | `200` with `data.otpToken` | TC-013 |

All other write requests to `*.talkspace.com` are aborted. This also stops analytics.

Other rules:
- Page objects in `pages/` hold locators and actions. Specs hold assertions.
- `utils/talkspaceApi.ts` holds all network control.
- Each test builds its own user, so tests run in parallel.
- `data-qa` is the test id attribute. It is used where no accessible locator works.

### Why not a real email inbox

We tried external disposable email providers and removed them on purpose. Deterministic network interception is more reliable.

- **mail.tm** was built and run against canary. The first real runs passed. Later:
  - The verification email arrived after 3 seconds, after 109 seconds, or not at all (5 runs of the resend test).
  - Canary returned `429` when tests ran in parallel.
  - The `/domains` endpoint then returned an empty list, and the domain used before was rejected as invalid. No inbox could be created.
- **Mailinator** was considered. Its free plan allows 60 reads per day, and polling uses that quickly.
- **Gmail API** was considered. It needs OAuth setup and secrets that reviewers do not have.

Mocks give the same result on every run, need no third party and create no accounts on canary.

### What the tests do not cover

- Account creation and OTP checks in the real backend.
- Duplicate email. Talkspace protects against account enumeration. It returns `201`, opens `/email-verification/sent` and sends a "Sign in to your account" email. It does not say that the email exists. We checked this by hand on canary. We did not automate it. A live test needs an existing account and sends a real email on each run. The suite stays self-contained, with no side effects and no skipped tests. TC-010 tests the error UI for a rejected registration (mocked `400`). It does not model a duplicate email.
- Email delivery and the real OTP value.
- The contract between the app and the API. It comes from manual network inspection, plus one real run against canary. If the API changes, these tests can still pass.

Contract tests, or a test mailbox you control, can cover this later.

## Status codes

| Call | Success | Error |
|---|---|---|
| Signup page load (TC-001) | 200 | - |
| Registration | 201 | 400 |
| OTP verification | 200 | 401 |
| OTP resend | 200 | not tested |

Registration and OTP statuses come from mocks. They test how the UI reacts, not what the backend returns. Validation tests assert that no request is sent.

## Logs

Each test prints lines with its case ID, for example `[TC-009] verification (mocked): status=200`. The lines appear in the terminal and in the HTML report. They include emails, nicknames and statuses. They never include passwords or tokens.

## Findings

1. **A rate-limited request shows "Error validating OTP".** In earlier runs against canary, the resend call returned `429` with `retry-after: 60`. The response had no CORS header, so the browser saw a network failure, and the user saw a wrong message.
2. **A non-JSON error from the registration call shows a raw parser error.** Observed with a mocked response.
3. **The verification email can be very late or never arrive.** Seen with mail.tm inboxes. The cause is unknown.
