---
name: qa-playwright-generate
description: Generate a clean TypeScript Playwright project (Page Object Model, isolated test data) from docs/test-plan.md. Use when Ran asks to automate the test plan or generate Playwright tests (תייצר טסטים).
---

# Generate Playwright TypeScript project

## Input
`docs/test-plan.md`. Only cases marked "automate: yes".

## Project layout
```
playwright.config.ts
tsconfig.json  (strict)
eslint config
pages/      one class per page or component (POM)
tests/      one spec file per feature
fixtures/   custom test fixtures
data/       data factories
utils/      small helpers
docs/
README.md
```

## Rules
- Clean project. No dead code. No duplicated code. Clear names.
- POM: locators and actions live in page objects. Assertions live in specs.
- Locators: `getByRole`, `getByLabel`, `getByText`, `getByTestId`. No CSS or XPath unless nothing else works.
- No hard waits (`waitForTimeout`). Use web-first assertions.
- One test per case ID. Put the ID in the title: `TC-001 ...`.
- Test data isolation: each test creates its own unique data with a factory (UUID or timestamp). No test depends on another test. No shared mutable state. Clean up in the fixture teardown.
- Parallel safe: `fullyParallel: true`. No `serial` mode.
- Config: `trace: 'on-first-retry'`, screenshot on failure, `baseURL` from env with a default, retries in CI only.
- Secrets and credentials come from env vars. Never hard-code them.
- README: how to install, run, and read the report. Link each spec to its case IDs.

## Verify before you finish
1. `npx tsc --noEmit` passes.
2. Lint passes.
3. `npx playwright test --workers=4 --repeat-each=3` passes.
4. Report failures honestly. Do not hide or skip a failing test.
