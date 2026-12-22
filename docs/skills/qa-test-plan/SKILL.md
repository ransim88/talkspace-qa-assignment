---
name: qa-test-plan
description: Create or update a QA test plan from docs/page-review.md, and keep Ran's own notes. Reusable in any project. Use when Ran asks for a test plan, or says "add this note to the plan" (תכין תוכנית בדיקות).
---

# QA test plan

## Input
- `docs/page-review.md` (required).
- The assignment text, if Ran gives it.

## Steps
1. Read the inputs. If `docs/test-plan.md` already exists, read it first.
2. Write or update `docs/test-plan.md` with these sections:
   - Scope and out-of-scope
   - Assumptions and risks
   - Test approach (functional, negative, boundary, a11y, responsive, cross-browser)
   - Test cases table: ID (TC-001), title, priority (P0-P2), type, preconditions, steps, expected result, automate (yes/no)
   - Test data needs (each test owns its data)
   - **My notes**
3. Keep a "My notes" section. Never overwrite it.
4. If Ran says "add this note to the plan", append it under "My notes" with the date.

## Re-run rule
- Never overwrite or reword the "My notes" section.
- Keep existing case IDs. Add new cases with new IDs. Never reuse an ID.
- Do not delete a case. Mark it "removed" and give the reason.
- Show Ran a short list of what changed.

## Rules
- Never invent product facts. Ask when a fact is missing.
- Mark cases that should not be automated, and say why.
