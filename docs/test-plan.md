# Test plan: Talkspace signup and email verification

## Scope
In scope: signup form on `/signup/autoswitchpt`, registration, email verification.
Out of scope: login, payment (Stripe), therapist matching, mobile apps, load tests, third-party SDKs.

### Important, but not in the 10 automated tests
| Area | Why it matters | Why it is not automated |
|---|---|---|
| Real account creation and real OTP check | Proves the backend contract | Needs a real mailbox. It creates accounts on canary |
| Email delivery and the real OTP value | Users cannot verify without the email | Needs a test mailbox you control. External providers were unreliable (see Architecture notes) |
| Duplicate email | Security: the app must not reveal that an email exists | Checked by hand: 201, `/email-verification/sent`, "Sign in to your account" email. A live test needs an existing account and sends a real email on each run |
| Resend rate limit (429) | Defect: the page shows "Error validating OTP" and the response has no CORS header | Cannot be reproduced on demand. Canary limits real requests |
| Non-JSON registration error body | Defect: the form shows a raw parser error | The page object and mocks support it, but it is not one of the 10 chosen cases |
| OTP expiry and attempt limits | Security | Real backend behaviour is unknown. Not investigated |
| Non-US country | The state field is removed for other countries | The page object and data builder support it. No test uses it |
| TC-006 password toggle and TC-011 legal links | P2 UI checks | Kept as extras to stay within 10 tests |
| Accessibility: keyboard order, contrast, focus after error | Compliance | Not checked yet |
| Responsive layout and other browsers | Users use phones and Safari | Chromium on desktop only |
| Contract tests between the app and the API | The mocks can drift from the real API | Needs a stable test environment |

## Assumptions and risks
- The signup and OTP calls are mocked with `page.route()`. The suite creates no accounts.
- The mocks follow the contract seen on canary. If the API changes, the tests can still pass.
- Each test uses a unique email to run in parallel.
- Feature flags can change the form. Tests must not depend on flag state.

## Approach
Functional, negative and boundary tests. Validation tests also check `aria-invalid`. Chromium first.

## Test cases
| ID | Title | Pri | Type | Expected result | HTTP status | Automate |
|---|---|---|---|---|---|---|
| TC-001 | Signup page shows all fields and the submit button | P0 | UI | Heading, Email, Password, Nickname, Country (US), State, Create account are visible | Page load 200 | yes |
| TC-002 | Empty submit shows required errors | P0 | Negative | No account created. Email, Password, Nickname invalid. "Please select a state." shown | No request | yes |
| TC-003 | Short password is rejected | P1 | Boundary | "Password must be at least 8 characters." | No request | yes |
| TC-004 | Short nickname is rejected | P1 | Boundary | "Must be at least 2 characters." | No request | yes |
| TC-005 | Invalid email format is rejected | P1 | Negative | "Please enter an email." shown, no registration request | No request | yes |
| TC-006 | Show/hide password toggle works | P2 | UI | Input type changes password to text and back | No request | no (extra) |
| TC-007 | Missing state blocks signup | P1 | Negative | "Please select a state." | No request | yes |
| TC-008 | Removed: merged into TC-009 | - | - | TC-009 covers registration and the OTP screen | - | no |
| TC-009 | Registration and email verification with a valid code | P0 | Happy path | OTP screen shown. Code accepted. Redirect to `/login#firstEmailVerification=true` | Registration 201, OTP 200 (mocked) | yes, mocked API |
| TC-010 | Rejected registration | P1 | Negative | The app sends `POST /v2/registration` with the entered email, nickname, password, country and state. After a 400, it shows "There was an error while registering." User stays on signup | Registration 400 (mocked) | yes, mocked API |
| TC-011 | Legal links and Log in link go to the right pages | P2 | UI | Correct URLs, legal links open in new tab | Page load 200 | no (extra) |
| TC-012 | Invalid OTP is rejected | P1 | Negative | "Error validating OTP". User stays on the OTP screen | Registration 201, OTP 401 (mocked) | yes, mocked API |
| TC-013 | A resent code uses the new token and verifies the account | P1 | Happy path | Resend request is sent. The next OTP request uses the new token. Redirect to login | Registration 201, resend 200, OTP 200 (mocked) | yes, mocked API |

Pick 10 for the assignment: TC-001, 002, 003, 004, 005, 007, 009, 010, 012, 013 (keep 006 and 011 as extras). TC-008 is merged into TC-009. TC-013 takes its place.

## Status codes and logs
- Success: 201 for registration, 200 for OTP and resend.
- Errors: 400 for registration, 401 for OTP.
- All statuses come from mocks. They test how the UI reacts, not the backend.
- Validation cases send no request, so they have no status. They assert that no request was sent.
- Each test prints its case ID with emails, nicknames and statuses. It never prints passwords or tokens.

## Architecture notes
The OTP and registration calls use deterministic network interception. We evaluated external disposable email providers. We built a mail.tm client and removed it on purpose:
- The verification email was late (109 seconds) or missing in some runs.
- Canary rate-limited parallel runs (429).
- mail.tm later returned no domains, so no inbox could be created.

Mailinator (60 reads per day on the free plan) and the Gmail API (OAuth and secrets) were considered and not built. Interception gives the same result on every run and creates no accounts. It does not test email delivery or the real backend.

## Test data
Each test builds its own email (unique tag plus UUID) and nickname. No shared accounts.

## My notes
(empty. Ask Claude to "add this note to the plan".)
