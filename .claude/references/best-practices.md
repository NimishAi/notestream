# Best practices: React Native / Expo

Rules for every code change in notestream. Where a rule conflicts with `AGENTS.md`, `AGENTS.md` wins.

## Project setup

- Install packages with `npx expo install <pkg>`, never `npm install`. It picks versions compatible with the SDK.
- Run `npx expo-doctor` after adding or upgrading a dependency.
- Do not hand-edit `ios/` or `android/`. Native configuration goes in `app.json`, config plugins, or `expo-*` config.
- Prefer Expo modules (`expo-*`) over third-party native libraries. A native library means a development build is required; Expo Go will not run it. Say so in the PR.
- Never commit secrets. Put API keys in environment variables read through the Expo config, and never ship a private key in the bundle.

## Language and types

- TypeScript for new code. Keep `npx tsc --noEmit` passing.
- No `any`. Use `unknown` and narrow it. Avoid `as` casts unless a comment explains why the type is known.
- Type props with explicit interfaces; export types that cross module boundaries.
- Model every state as a union when possible (`'idle' | 'loading' | 'error' | 'ready'`) instead of several booleans.

## Components

- Function components only. Keep them small and focused.
- Separate presentation from logic: a presentational component takes props; a hook or service owns data, side effects, and storage.
- Give every list item a stable `keyExtractor` or `key`. Never use array index as the key for reorderable or filterable lists.
- Use `FlatList` (or `FlashList` if adopted) for any list that can grow. Do not `map` a long array inside a `ScrollView`.
- Memoize only where profiling or a clear re-render problem justifies it (`React.memo`, `useMemo`, `useCallback`). Do not wrap everything by default.
- Pass stable references to list `renderItem` and memoized children; avoid creating new objects in hot render paths.

## Hooks and effects

- Follow the rules of hooks; no conditional hook calls.
- List every value an effect reads in its dependency array. Do not silence the lint rule to hide a stale value.
- Clean up subscriptions, timers, and listeners in the effect return.
- Avoid effects for derived state; compute it during render.
- Guard async work against unmounted components and out-of-order responses.

## Navigation

- Use Expo Router once adopted: routes live in `src/app/`, and every file there is a screen. `_layout.tsx` defines navigators.
- Keep non-route code (components, hooks, services, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Validate route params before use; they are strings and may be missing.
- Do not put business logic in layouts.

## State and data

- Start with local state and props. Lift state only as far as needed. Add context for truly app-wide values, and a global store only after local state and context fail.
- Keep server or storage shapes behind a service layer; map them to app types at the boundary.
- Persist sensitive data with `expo-secure-store`, not `AsyncStorage`. Use `AsyncStorage` (or the chosen storage module) for non-sensitive data only.
- Handle loading, error, empty, and offline states for every async screen.

## Styling and UI

- Use `StyleSheet.create` (or the project's chosen styling approach); keep style objects out of render when they are static.
- Touch targets at least 44×44 pt. Provide `accessibilityLabel` and `accessibilityRole` for icon-only controls.
- Respect safe areas (`react-native-safe-area-context` or Expo's equivalents) and the keyboard (`KeyboardAvoidingView` or the platform-correct pattern).
- Support dynamic text sizes; do not use fixed heights for text containers.
- Check both platforms. Use `Platform.OS` or platform file extensions (`.ios.tsx`, `.android.tsx`) only when behavior genuinely differs.
- Support light and dark color schemes if the app defines them.

## Performance

- Avoid work on the JS thread during animations; use Reanimated worklets for gesture-driven or frame-by-frame animation.
- Size images explicitly; use appropriately sized assets; do not bundle unused assets.
- Keep bundles small: import from specific paths, avoid heavy libraries for small tasks.
- Measure before optimizing (React DevTools profiler, Flipper/Expo tooling) and state the measured result in the PR.

## Errors, logging, and privacy

- Fail visibly to the user for recoverable errors; report unrecoverable ones to the error reporter once configured.
- Never log tokens, passwords, or personal content. Strip sensitive fields before logging.
- Request permissions only when a feature needs them, with a clear reason string in `app.json`.

## Code quality

- Names describe intent. Avoid abbreviations except widely known ones.
- One concept per file. Remove dead code; do not leave commented-out code.
- No `console.log` left in committed code.
- Lint and typecheck must pass before a change is done.
- Keep diffs focused. Separate refactors from behavior changes when possible.
