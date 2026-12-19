# Implementation plan: template

Turn the approved design brief into ordered, verifiable steps. Each step should be small enough to review on its own and end in a state where the app still builds and tests pass.

---

## Summary

- **Goal:** one sentence
- **Design brief:** link or path
- **Estimated size:** files touched, rough line count
- **Native build required:** yes / no (if yes, which step triggers it)

## Assumptions

- ...

## Steps

Use this format for every step.

### Step N: <short title>

- **Purpose:** why this step exists
- **Files:**
  - create: `path/to/new-file`
  - modify: `path/to/existing-file`
- **Changes:** what to add or change, in plain terms
- **Depends on:** Step X (or none)
- **Done when:** observable result
- **Verify by:**
  - typecheck: `npx tsc --noEmit`
  - lint: `npx expo lint`
  - test: `<specific test file or behavior>`
  - manual: `<screen and action on iOS/Android>`

Example:

### Step 1: Add the notes storage service

- **Purpose:** isolate persistence behind a typed interface so UI does not touch storage directly
- **Files:**
  - create: `src/services/notesStorage.ts`
  - create: `src/services/notesStorage.test.ts`
- **Changes:** `loadNotes`, `saveNote`, `deleteNote` returning typed results; errors mapped to a `StorageError` type
- **Depends on:** none
- **Done when:** service passes unit tests for empty, populated, and failed-read cases
- **Verify by:** `npx jest src/services/notesStorage.test.ts`; `npx tsc --noEmit`

## Ordering rules

- Put shared types and services before the UI that uses them.
- Put refactors that do not change behavior in their own steps, before behavior changes.
- Put config and dependency changes early, and mark any step that needs a new development build.
- Keep the last step as integration and cleanup; nothing should be left as dead code.

## Risks per step

| Step | Risk | Mitigation |
|---|---|---|
| | | |

## Rollback

How to back out each step, or the whole change, if it goes wrong after release.

## Completion checklist

- [ ] All steps done, each verified as written above
- [ ] Code review run on all changes; blocker and major findings fixed
- [ ] Tests added for new behavior and for each fixed bug
- [ ] `npx tsc --noEmit` passes
- [ ] `npx expo lint` passes
- [ ] Manual checks on iOS and Android completed, or listed as pending
- [ ] PR description written from `pr-description.md`
