# Pull request description: standard

Use this for every PR in notestream. The description is for the reviewer and for the person reading history later, so it should say what changed, why, and how it was verified.

## Title

- Imperative, under 72 characters: `Add offline notes sync`, `Fix crash when opening empty note`.
- Prefix with a type if the team uses one: `feat:`, `fix:`, `refactor:`, `chore:`, `test:`, `docs:`.
- Do not include ticket numbers unless the team requires them; if it does, put them at the end.

## Body template

```markdown
## Summary

<2–4 sentences: what changed and why. Lead with the user-visible effect.>

## Design

<Link to the design brief if one exists. For small changes, write "Not required (small change).">

## Changes

- <file or area>: <what changed>
- <file or area>: <what changed>

## Platform and build impact

- Platforms affected: iOS / Android / web
- Native change (app.json, plugin, native module): yes / no
- Requires development build (Expo Go will not run it): yes / no
- Requires new EAS build or OTA update (`eas update`): <which>
- Dependencies added or upgraded: <list, installed with `npx expo install`>

## How it was tested

- Automated: <tests added or updated, and the command run with its result>
- Typecheck: `npx tsc --noEmit` — pass/fail
- Lint: `npx expo lint` — pass/fail
- Manual (device/simulator): <device, OS version, steps>

## Screenshots or recordings

<For any UI change: before and after, for both iOS and Android where they differ. Remove this section if there is no UI change.>

## Risks and rollback

- Risk: <what could go wrong>
- Rollback: <how to revert, including whether an OTA update can undo it>

## Review notes

- <Anything the reviewer should look at closely, or decisions they should weigh in on>
- <Known limitations or follow-up work, with tickets if any>
```

## Quality bar

- A reviewer can understand the change without opening the diff.
- Every claim about testing is backed by a command you ran or a step you performed. Say "not run" when that is the case.
- No secrets, tokens, personal data, or private URLs in the description, screenshots, or logs.
- If the PR is large (more than about 400 changed lines or several areas), split it or explain why it cannot be split.
- If the change needs a development build, say so in the first paragraph of the summary.
