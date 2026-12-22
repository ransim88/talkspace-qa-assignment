---
name: qa-page-review
description: Review a web page as a QA engineer and write docs/page-review.md. Use when Ran gives a URL and asks to review, explore, or analyze a page for testing (תבדוק את הדף, review the page).
---

# QA page review

## Input
A page URL. Optional: the assignment text.

## Steps
1. Open the page with Playwright (MCP browser tools if available, else a short `npx playwright` script). Take an accessibility snapshot and a screenshot.
2. List every interactive element: name, role, type, validation rules you can see.
3. List user flows: happy paths, alternate paths, error paths.
4. List page states: empty, loading, error, success, disabled.
5. Check responsive layout, keyboard use, and basic accessibility (labels, roles, focus order, contrast).
6. Note risks: validation gaps, security, data, third-party calls, flaky areas.
7. Write `docs/page-review.md` with sections: Summary, Elements, Flows, States, Risks, Accessibility, Open questions.
8. Save screenshots in `docs/assets/`.

## Rules
- Write only what you saw. Never invent product facts.
- If a fact is missing, put it in "Open questions" and ask Ran.
- Short sentences. One idea per sentence.

## Checklist
- Every element on the page is listed.
- Every open question is written down.
