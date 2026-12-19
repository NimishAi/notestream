# Features

Each feature lives in its own folder here. Routes stay in `src/app/`; a route file should only compose screens from a feature, not hold feature logic.

## Layout

```
src/features/<feature-name>/
  components/    UI components used only by this feature
  hooks/         hooks with state or side effects
  services/      data access, storage, network (no UI)
  utils/         pure functions
  types.ts       types owned by this feature
  index.ts       public API: the only file other code may import
  README.md      what the feature does, its entry route, open questions
```

## Rules

- Import another feature only through its `index.ts`, never a deep path into its folder.
- Code shared by two or more features moves to `src/shared/`, not copied.
- Tests sit next to the code they test (`Name.test.tsx`), or in `__tests__/` when that is clearer.
- Keep each feature's folder self-contained so it can be reviewed and removed as a unit.
