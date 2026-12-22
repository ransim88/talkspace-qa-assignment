# AI prompts

Tools: Claude Code (Claude) for all the work. Gemini helped me draft the longer, structured prompts (Prompts 4, 7 and 11).

## Session 1: skills, page review, test plan

**Prompt 1** (context-setting prompt for building the modular QA skill pipeline)

Setup prompt. The quality rules are in the skills, not in this prompt.

```
1. i'll need to create a project in type script and playwright.
how can i create skills for qa home assignments?
and skills for:
1. review a web page
2. create test plan to the page
3. generate the test plan into a playwright type script project
```

**Prompt 2**

```
sounds great!
this is the assignment:
[the full text of the take-home assignment, pasted as received. Not repeated here.]
```

The skills that came out of this session are part of the prompting:

- [qa-home-assignment](skills/qa-home-assignment/SKILL.md)
- [qa-page-review](skills/qa-page-review/SKILL.md)
- [qa-test-plan](skills/qa-test-plan/SKILL.md)
- [qa-playwright-generate](skills/qa-playwright-generate/SKILL.md)

Claude wrote the page review and the test plan in that session. It did not run those two skills as commands.

## Session 2: decisions and test code

Session breaks were bridged with a notes file. Those two prompts are omitted. They carried no decisions about the tests.

**Answers to the AI's questions** (how to read the verification email, and whether to approve the 10 cases)

```
in my previous work i used mailinator to create accounts,
how can we get the email with api?
```

```
the bad verification is important (security) , can we combine it with the display test? or it cannot happen?
```

**Prompt 3**

```
2. yes
1. how to do it? can you guide me? is it free ?
```

Here "2. yes" approves the swap of TC-006 (password toggle) for TC-012 (bad verification).

**Prompt 4**

```
I manually inspected the network traffic for the OTP email verification step in Talkspace. Please update the Playwright test suite to use network interception (`page.route()`) for this endpoint instead of relying on an external email provider:

1. **Endpoint:** `POST https://clientapi.canary.talkspace.com/v2/auth/email-verification/otp`
2. **UI Behavior:** Typing the 6th digit into the OTP input boxes automatically triggers the API request (there is no separate Submit button).
3. **Failure Scenario (Invalid OTP):**
   - Intercept the request and fulfill with status `401` and an empty response body (`body: ''`).
   - Assert in the UI that the exact error message `"Error validating OTP"` is displayed.
4. **Success Scenario (Valid OTP):**
   - Intercept the request and fulfill with status `200` and the following JSON body:
     `{"data":{"redirectUrl":"https://app.canary.talkspace.com/login#firstEmailVerification=true&tlt=mock-token"}}`
   - Assert in the UI that the browser redirects to `/login#firstEmailVerification=true` (which marks the successful completion of the signup & verification happy path).

Please update the Page Objects, test specs, and `README.md` accordingly, and run the suite to verify stability.
```

**Prompt 5**

```
yes please, for the interviewers

also:
1. do you think that the page.route use is good? or it will be better to connect to google mail api?
what is the effort of this?
can you create the google user for it?
```

**Prompt 6**

```
yes, also add the considiration between gmail and mock
also change in the table that real email - 
reviewers can run it in env variables from github
they don't need it locally
```

**Prompt 7**

```
I manually verified that Talkspace accepts `mail.tm` addresses and delivers the verification email within seconds. Please update the test suite to use the real `https://api.mail.tm` REST API for true end-to-end email verification:

1. **Create a helper (`utils/mailTmClient.ts`):**
   - `createTempInbox()`: Fetches an active domain from `GET /domains`, creates a unique account via `POST /accounts`, retrieves a Bearer token via `POST /token`, and returns `{ address, password, token }`. Include a small retry/backoff mechanism in case of `429 Too Many Requests`.
   - `waitForOtpCode(token, timeoutMs = 45000)`: Polls `GET /messages` every 2.5 seconds, fetches the message body from `GET /messages/{id}` (filtering/checking for the latest message from `team@talkspace.com`), and extracts the 6-digit OTP code using regex.

2. **Apply selectively to avoid unnecessary API load:**
   - Use `createTempInbox()` and `waitForOtpCode()` ONLY for the tests that genuinely require receiving an email (the main E2E Happy Path registration + verification test, and the Resend OTP test).
   - For negative validation tests and invalid OTP tests (typing `000000` and asserting `"Error validating OTP"`), use standard unique `@example.com` addresses without calling `mail.tm`.

3. **Stability & Timeouts:**
   - Set an appropriate test timeout (e.g., `60000ms`) for the E2E email tests to allow plenty of buffer for email delivery.
   - Update `README.md` to explain this hybrid strategy (real E2E email verification via `mail.tm` API for core flows + isolated/mocked checks for edge cases to prevent rate-limiting).

Run the full test suite afterward (including `--repeat-each=2`) to verify stability.
```

**Prompt 8**

```
i want to verify the following points in the tests:

1. in the test plan and in the tests also verify the status code (200) for success, 4xx for errors
2. in the tests print relevant information - ids, names, emailes according to the scenario.
3. verify that all md files are updated.
4. how did you implemented the mail.tm ? api request to get the email, then continue?
```

**Prompt 9** (after a failed TC-013 run, and a proposal to raise the email waits. This first fix only hid the problem. Prompt 10 asked for the real cause)

```
yes - also mark it as flaky in the playwright runner
```

**Prompt 10** (after the real tests failed again)

```
still failed
what happened? can you explain?
please investigate the failure, suggest a plan to fix the issue
those test are the importanat tests we have
```

**Prompt 11**

```
`mail.tm` is consistently failing with empty domains, so keeping it in the codebase only adds dead code and latency before falling back. 

Please remove the `mail.tm` integration completely (`utils/mailTmClient.ts` and any fallback wrapper logic) and standardize the OTP verification tests cleanly on deterministic `page.route()` interception using the real Talkspace `/v2/auth/email-verification/otp` contract (`200` with `data.redirectUrl` for valid OTP, `401` for invalid OTP).

Also update `README.md` and `docs/test-plan.md` to reflect this clean architecture (mentioning in the architectural notes that we evaluated external disposable email providers and deliberately removed them in favor of deterministic network interception for reliability).

Finally, remove any temporary debug files (like `zz-debug` or `HANDOFF.md`) and run the full 10-test suite (`--repeat-each=2`) to verify everything is clean and green.
```

## Session 3: code review and reflection

**Prompt 12**

```
please go over the home-assignment:
[the full text of the take-home assignment. Not repeated here.]

then :
1. do a code review
2. help me with part 2 and the prompts.md file
```

Claude ran the type check, lint and tests, and reported doc drift and small code issues. I approved the fixes.

## How the output was checked and corrected

| What was wrong or unproven | How it was found | Correction |
|---|---|---|
| The page review said a POST "fires on submit" | Session notes flagged it as not verified | Reworded to what was observed |
| The page review said no email error message exists | TC-005 failed | `a@b` shows "Please enter an email." |
| TC-001 expected the country text to be visible | Test run | The text sits in a zero-height element. Assert on the dropdown |
| TC-005 used `not-an-email` | Test run | The browser blocks it before the app. Use an email that the browser accepts and the app rejects (`qa@nodomain`) |
| TC-010 expected the server's error text | Test run and probes | The app shows its own message |
| The resend test failed with "Error validating OTP" | Parallel runs and response logging | Canary returned `429`. The real-email tests were removed later |
| The expected success status for registration was 200 | The new status assertion failed | Canary returns `201` |
| The registration mock put its values after `#` | TC-009 checked the real `redirectURL` | The real values are in the query string. The mock now matches |
| The email waits assumed delivery within seconds | TC-013 failed. A 5-run measurement | Longer waits and a retry did not help. mail.tm later returned no domains. The mail.tm tests were removed |
| TC-009, 012 and 013 failed in parallel runs | Failure report, a timing probe, and the app code | The app waits 2 seconds after registration when a `userID` is returned. The wait for the OTP screen is now 20 seconds |
| Claude concluded that a duplicate registration left an unverified account | My inbox showed a "Sign in to your account" email | The account already existed. Recorded as a manual finding (protection against account enumeration) |
| A real submit would create accounts on canary | Probe with all write requests blocked | All tests mock or abort writes. The suite creates no accounts |

Checks on the final suite: type check, lint, and the full test run. See the README for how to run them.
