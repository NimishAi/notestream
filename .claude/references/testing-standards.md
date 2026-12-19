# Testing standards: React Native / Expo

Every code change ships with tests appropriate to its risk, and the test-engineer skill validates them. This file defines what "appropriate" means for notestream.

## Test levels

| Level | Covers | Tooling | Runs in |
|---|---|---|---|
| Unit | Pure functions, validation, formatting, reducers, mappers | Jest (`jest-expo` preset) | Node |
| Hook | Custom hooks, state transitions, effect cleanup | `@testing-library/react-native` `renderHook` | Node |
| Component | Rendering, interaction, loading/error/empty states | `@testing-library/react-native` | Node |
| Route / flow | Navigation, params, screens together | Expo Router test utilities or component tests | Node |
| End-to-end | Critical journeys on a real build | Maestro or Detox | Simulator/emulator, dev build |

Expo Go is not a test target for native-module behavior. Use a development build for E2E.

## Setup expectations

- Test runner: Jest with `jest-expo`. Install with `npx expo install jest-expo jest` and `npm install -D @testing-library/react-native` (install versions via `npx expo install` where Expo supplies them).
- Config lives in `jest.config.js` (or the `jest` key in `package.json`). Keep the `setupFilesAfterEach` / mock setup in one file.
- Test files: colocate as `Name.test.tsx` next to the source, or in `__tests__/` if that is the team's convention. Keep helpers in `test-utils/` outside `src/app/` so Expo Router does not treat them as screens.
- Scripts: `npm test` runs once; `npm run test:watch` runs in watch mode (add if missing).

## What must be tested

- Every new pure function with branching logic.
- Every new or changed component's user-visible behavior: what renders, what happens on press/input, and loading/error/empty states.
- Every bug fix: a regression test that fails before the fix and passes after.
- Every service boundary: success, failure, and malformed-data cases.
- Permission-gated or platform-specific branches: test each branch.

Not required: snapshot tests of large trees with no behavioral assertion; third-party library internals; styling values.

## Writing tests

- Name tests as sentences describing behavior: `shows the empty state when there are no notes`.
- Arrange, act, assert. One behavior per test.
- Query by role, text, or label first (`getByRole`, `getByText`, `getByLabelText`). Use `getByTestId` only when nothing better exists.
- Use `findBy*` or `waitFor` for async UI; never fixed `setTimeout` sleeps.
- Use fake timers when code depends on time; restore real timers afterward.
- Mock at module edges: native modules (`expo-*`), storage, network. Use the mocks `jest-expo` provides before writing your own.
- Reset mocks between tests (`clearMocks` / `resetMocks` in config). No shared mutable state.
- Cover edge cases: empty input, null/undefined, boundaries, rejected promises, unmount during async work.
- Keep tests type-checked: no `any` to bypass types.

## Running tests

```bash
npx jest --watchAll=false                       # full suite
npx jest path/to/File.test.tsx                  # one file
npx jest --watchAll=false -t "<test name>"      # one test
npx tsc --noEmit                                # typecheck, includes tests
npx expo lint                                   # lint
```

## Quality gates

A change is not validated until all of these are true:

- [ ] New and changed behavior has tests.
- [ ] Every bug fix has a regression test, and it was seen to fail without the fix.
- [ ] Full suite passes.
- [ ] `npx tsc --noEmit` passes.
- [ ] `npx expo lint` passes.
- [ ] No tests were skipped (`it.skip`, `xit`, `describe.skip`), deleted, or loosened to get green. Any skip needs a linked issue and a reason in the PR.
- [ ] Flaky tests were fixed at the root (timers, unawaited promises, shared state), not retried or given longer timeouts.

## Manual verification

Automated tests do not replace device checks. For UI or native changes, verify on:
- An iOS simulator or device, and an Android emulator or device, for any user-facing change.
- Both light and dark mode if the screen supports them.
- Dynamic text at a large size.
- Offline and slow network, for any screen that fetches or syncs.
- A cold start after the change, to catch startup crashes.

Record what was checked in the PR's "How it was tested" section. Mark anything not checked as pending.

## Coverage

Coverage is a signal, not a target. Do not add tests whose only purpose is to raise a number. If coverage is measured, new code should be covered by behavioral tests, and the PR should explain any uncovered branch that matters.
