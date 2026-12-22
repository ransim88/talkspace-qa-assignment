# Page review: Talkspace signup (autoswitchpt)

URL: https://app.canary.talkspace.com/signup/autoswitchpt
Reviewed with Playwright (Chromium, desktop). The first review submitted no valid form. Later experiments created test accounts on canary. The final suite creates none.

## Summary
A single-page signup form. The URL slug `autoswitchpt` is a therapist slug (the page calls `clientapi/v2/therapist/slug/autoswitchpt`).

## Elements
| Element | Role | Notes |
|---|---|---|
| Email | textbox, required | Native `required`. `a@b` shows "Please enter an email." A value without `@` is stopped by the browser. |
| Password | textbox, required | Message: "Password must be at least 8 characters." |
| see password | button | Toggles input type from password to text (verified). |
| Nickname | textbox, required | Message: "Must be at least 2 characters." |
| Country | textbox (dropdown), default "United States" | Options list not readable by role `option`. Needs another locator. |
| State | textbox (dropdown) | Message on empty submit: "Please select a state." |
| Create account | button | Submit. |
| Legal links (Telemedicine, Terms of use, Privacy policy, US State Privacy Rights) | link | Open in new tab. |
| Log in | link to `/login` | |

## Flows
- Happy path: fill all fields, submit, then the OTP screen (`/email-verification/otp`, 6 inputs, auto-submit). Verified end to end on canary.
- Negative: empty submit, invalid email, short password, short nickname, missing state.
- Navigation: legal links, log in link.

## States seen
- Initial: empty form, Country = United States.
- Validation: fields marked `invalid`, inline messages for email, password, nickname, state.
- Registration error: "There was an error while registering."
- OTP error: "Error validating OTP".

## API calls (`clientapi.canary.talkspace.com`)
| Call | Success status | Response |
|---|---|---|
| `POST /v2/registration` | 201 | `userID`, `redirectURL` |
| `POST /v2/auth/email-verification/otp` | 200 | `data.redirectUrl` |
| `POST /v2/auth/email-verification/otp/resend` | 200 | `data.otpToken` |

## Network and third parties
`matchapi .../dispatcher/entrypoint` (POST, seen on page load and during invalid submits; not verified that submit triggers it), LaunchDarkly, Stripe, Braze, New Relic, Google Maps.

## Finding
In runs with mail.tm inboxes, the verification email was late (109 seconds) or missing (over 120 seconds) in some runs.

A `429` from the OTP resend call has no CORS header. The page shows "Error validating OTP". Observed on canary.

If `POST /v2/registration` fails with a non-JSON body, the form shows a raw parser error (`Unexpected token ... is not valid JSON`). Observed with a mocked response.

Duplicate email: Talkspace protects against account enumeration. A registration with an email that already has an account returns `201` and opens `/email-verification/sent`. Talkspace sends a "Sign in to your account" email and does not say that the email exists. Verified manually on canary.

## Risks
- A live test creates real accounts on canary (test data cleanup). The suite mocks all writes, so it creates no accounts.
- Duplicate email: see Finding. The suite has no live duplicate-email test. It would need an existing account and would send a real email on each run.
- Feature flags (LaunchDarkly) can change the form.
- Third-party scripts can slow the page or fail in CI.

## Accessibility notes
- Fields have accessible names and `required`.
- Password toggle has a name ("see password").
- Not yet checked: keyboard order, contrast, focus after error.

## Open questions
1. Answered: a duplicate email returns 201 and the user gets a "Sign in to your account" email. Open: does the response body differ from a new registration?
2. Can canary accounts be deleted after a test?
3. Is `autoswitchpt` a stable slug for all tests?
4. Which email format rule does the app apply? `a@b` is rejected.
5. What is the rate limit on canary?
6. Is there a test mailbox or a bypass for the verification email?
