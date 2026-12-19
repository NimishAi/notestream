# Engineering references: notestream (React Native / Expo)

Claude reads these before developing, designing, planning, reviewing, or testing code in this repo. The `plan` skill points here at the start of every change.

| File | Use it when |
|---|---|
| [best-practices.md](best-practices.md) | Writing or changing any code |
| [design-brief.md](design-brief.md) | Medium or large changes (template to fill in before coding) |
| [implementation-plan.md](implementation-plan.md) | Breaking a design into ordered steps (template) |
| [pr-description.md](pr-description.md) | Writing a pull request title and description (template) |
| [testing-standards.md](testing-standards.md) | Writing, running, or reviewing tests |

## Project facts (keep in sync with `package.json` and `app.json`)

- Expo SDK 58 (`expo ~58.1.4`), React 19.3, React Native 0.88.
- Package manager: npm (`package-lock.json`). Use `npx` unless `bun.lock` appears.
- Current entry: `index.js` → `App.js`. `AGENTS.md` requires Expo Router with routes in `src/app/`. When routing is introduced, follow `best-practices.md` section "Navigation".
- `ios/` exists. Treat it as generated: configure native behavior in `app.json` and config plugins, never by hand.
- Expo API questions: check `https://docs.expo.dev/versions/v58.0.0/` (or `https://docs.expo.dev/llms.txt`), never memory.

## Commands

```bash
npx expo start            # dev server
npx tsc --noEmit          # typecheck
npx expo lint             # lint
npx expo-doctor           # dependency and config health
npx expo install --fix    # align package versions to the SDK
npx jest --watchAll=false # tests, once test setup exists
```
