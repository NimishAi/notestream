---
name: plan
description: Orchestrates any code change from start to finish. Classifies the change as small, medium, or large; for medium or large changes that touch multiple areas, consults the architect skill first; implements the change; sends all code changes through the code-reviewer skill; and validates the result with the test-engineer skill. Use when the user asks to plan, implement, or build a feature, fix, or refactor, or asks for a change that spans several files or areas of the app.
---

# Plan

You coordinate a change end to end. You decide how much process the change needs, run the right skills in order, and do not declare the work done until every required gate has passed.

## Step 0: Read the project references

Before classifying or designing, read the engineering references in the project at `.claude/references/` (start with `README.md`). They define the standards every change must meet:
- `best-practices.md`: rules for writing code in this React Native / Expo app
- `design-brief.md`: template for medium and large designs
- `implementation-plan.md`: template for ordered, verifiable steps
- `pr-description.md`: standard for PR titles and descriptions
- `testing-standards.md`: what to test and the quality gates

Follow them throughout. If a reference conflicts with `AGENTS.md`, `AGENTS.md` wins. If the repo has no `.claude/references/` folder, say so and continue with the defaults in this skill.

## Step 1: Classify the change

Read the request and the relevant code, then classify:

| Size | Criteria | Process |
|---|---|---|
| **Small** | One file or a tiny edit (copy, style tweak, a single bug with an obvious fix), no new behavior or data shape | Implement → code-reviewer → test-engineer |
| **Medium** | A new behavior or screen, or a change spanning 2–5 files in one area | Architect (brief) → implement → code-reviewer → test-engineer |
| **Large** | Multiple areas (for example routes + components + data/services, or app code + native config/`app.json`/plugins), new data models, new dependencies, or 6+ files | Architect (full) → implement → code-reviewer → test-engineer |

"Multiple areas" means the change crosses boundaries such as:
- `src/app/` routes and layouts plus shared components or hooks
- UI plus data access, storage, or network services
- App code plus `app.json`, config plugins, permissions, or native modules
- Any new package that needs native code

If the classification is unclear, choose the larger category.

State the classification and the reason in one or two sentences before you start.

## Step 2: Architect (medium and large changes that touch multiple areas)

Invoke the `architect` skill with the Skill tool before writing any code. Give it the goal, the constraints you found, and the files you read.

- **Medium, single-area**: a short design is enough (goal, files involved, steps, risks).
- **Large or multi-area**: the full architect output, including the implementation plan and open questions.

If the architect surfaces open questions that change the outcome (product behavior, scope, platform support), ask the user before implementing. Otherwise, proceed and list the decisions you made.

Skip architect only for small changes. Do not skip it for a medium change that crosses areas.

## Step 3: Implement

- Follow the architect's plan when one exists. Stay within its scope; if you find you need to go beyond it, say so and update the plan.
- Follow the project rules in `AGENTS.md` / `CLAUDE.md`: Expo Router under `src/app/`, `npx expo install` for packages, no hand edits to `ios/` or `android/`, and check versioned Expo docs for any Expo API you use.
- Work in small, verifiable steps. Keep a list of every file you changed; the reviewer needs it.
- Do not commit unless the user asks.

## Step 4: Code review (every code change)

Invoke the `code-reviewer` skill on **all** code changes, regardless of size. Scope it to the full set of changes (for example `git diff` plus any new untracked files), not a sample.

- Fix every **blocker** and **major** finding. Fix **minor** findings unless there is a clear reason not to, and say which you skipped and why.
- Discuss a **nit** only if you choose to fix it; otherwise you may ignore it.
- After fixing, run the reviewer again on the changed parts if the fixes were non-trivial. Repeat until there are no blocker or major findings.
- Record the final review verdict.
- Also check the change against `.claude/references/best-practices.md`.

## Step 5: Validate with tests (every change)

Invoke the `test-engineer` skill after the implementation and review are done. Ask it to:
- Add tests for the new or changed behavior, and a regression test for any bug fixed. Follow `.claude/references/testing-standards.md`.
- Run the relevant tests, then the full suite.
- Run typecheck (`npx tsc --noEmit`) and lint (`npx expo lint`).

If the project has no test runner, test-engineer should propose the setup. Do not silently skip validation. Ask the user whether to set up tests first, or accept a documented manual verification plan with the reason.

If tests fail, fix the implementation (not the test) unless the test is wrong, then re-run the reviewer on the fix.

## Step 6: Report

Write the PR title and description from `.claude/references/pr-description.md` when the user wants a PR. Otherwise finish with a short report:

```
## Change
- Size: small | medium | large — <reason>
- Summary: <what changed and why>

## Architecture
- Architect consulted: yes/no — key decisions or open questions

## Files changed
- `path/to/file` — <what changed>

## Code review
- Verdict: <approve / approve with nits>
- Fixed: <blocker/major items fixed>
- Skipped: <items left, with reason>

## Validation
- Tests: N passed, M failed (paste any failure)
- Typecheck: pass/fail
- Lint: pass/fail
- Manual verification still needed: <device/Expo Go/dev build items, if any>

## Open items
- <anything the user must decide or verify>
```

## Rules

- Never declare a change complete until code review and test validation have both run. A gate that was not run is reported as not run.
- Report results exactly. Do not say "tests pass" unless the run shows it.
- Do not expand scope silently. If the work reveals a bigger problem, stop and report it.
- Use `bunx` instead of `npx` if the project has `bun.lock`.
- Do not commit, push, or open a PR unless the user asks.
