# Design brief: template

Fill this in before coding any medium or large change. Keep it to one or two pages. Save the completed brief in the PR description or as `docs/design/<short-name>.md` if the team wants it kept.

---

## 1. Title and status

- **Title:**
- **Status:** draft | proposed | approved | superseded
- **Author / date:**
- **Size:** medium | large (see `plan` skill for classification)

## 2. Problem

What user or engineering problem is being solved? Why now? Who is affected?

## 3. Goals

- ...

## 4. Non-goals

Explicitly out of scope for this change.
- ...

## 5. Context reviewed

Files, modules, and docs read before designing. Note anything that constrains the solution.

- `path/to/file` — what it establishes
- Expo docs checked: `<URL and version>`

## 6. Constraints

- **Platforms:** iOS / Android / web (which ones must work?)
- **Expo SDK / native:** does this need a native module or config plugin? Does it require a development build (Expo Go will not run it)?
- **Performance:** list size, animation, startup impact, low-end devices
- **Offline / connectivity:** works offline? sync needed?
- **Privacy and security:** what data is stored, where, and is it sensitive?
- **Accessibility:** screen reader, dynamic text, touch targets

## 7. Options considered

Only when a real choice exists.

| Option | Summary | Pros | Cons | Cost / risk |
|---|---|---|---|---|
| A | | | | |
| B | | | | |

## 8. Decision

Chosen option and the reason, tied to the constraints above.

## 9. Design

- **Screens / routes:** `src/app/...` (once Expo Router is in place)
- **Components:** names, responsibilities, props (key types only)
- **Hooks and services:** data flow, side effects, boundaries
- **State ownership:** which component or store owns each piece of state
- **Data model:** types and storage shape; migration needed?
- **States:** loading, error, empty, offline for each async view
- **Native / config impact:** `app.json` changes, plugins, permissions, dev build

Include a simple diagram or list of data flow if it helps.

## 10. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| | | | |

## 11. Open questions

Questions that must be answered before or during implementation. Name who decides each.
- ...

## 12. Testing approach

- Unit / hook / component / E2E coverage planned (see `testing-standards.md`)
- Regression tests for any bug being fixed
- Manual checks on device (iOS and Android)

## 13. Rollout

Feature flag? Staged release? EAS update or new native build? Rollback plan.
