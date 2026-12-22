---
name: qa-home-assignment
description: Run the full QA home-assignment flow: scaffold a TypeScript Playwright project, review the page, write the test plan, generate the tests. Use when Ran starts a QA home assignment (משימת בית).
---

# QA home assignment (orchestrator)

## Input
Assignment text and page URL. If either is missing, ask Ran.

## Steps
1. Create the project folder. Run `npm init playwright@latest` (TypeScript, no GitHub Actions unless asked). Add `docs/`.
2. Read the assignment text. Do not save it in the repo. It belongs to the company.
3. Run `qa-page-review` on the URL.
4. Run `qa-test-plan`. Stop. Show Ran the plan. Wait for Ran's notes and approval.
5. Run `qa-playwright-generate`.
6. Run the tests. Fix real problems in the code. Do not weaken assertions to pass.
7. Update the README with setup, run commands, design decisions, and known limits.
8. Tell Ran what is done, what failed, and what to review.

## Rules
- Ran must understand and defend every line. Keep the code simple.
- Never invent facts. Ask when a fact is missing.
- Do not submit or send anything. Ran does that.
