# Login feature: design brief and implementation plan

## 1. Summary

- **Feature:** Login screen with four sign-in methods and password recovery.
- **Size:** Large (routes, feature module, service layer, native social sign-in later).
- **Status:** Proposed. UI and service contract are built; real identity provider and social SDKs are pending decisions (section 11).

## 2. Problem

Users cannot sign in to notestream. We need a login screen that supports:

- Email and password
- Phone number with a one-time passcode (OTP)
- Google and Facebook sign-in
- Forgot password

## 3. Goals

- One login screen reachable at `/login`, with the methods above.
- A forgot-password screen reachable at `/forgot-password`.
- Auth logic behind one interface (`AuthService`) so the UI does not depend on any provider.
- Validation, loading, error, and success states for every action.

## 4. Non-goals

- Sign-up and account creation (separate feature).
- Session persistence and route guards (separate feature; depends on the provider chosen).
- Choosing or configuring the identity provider (decision required, section 11).

## 5. Context reviewed

- `package.json`: Expo SDK 58, React 19.3, React Native 0.88, Expo Router, TypeScript, Jest with jest-expo, Testing Library v14.
- `AGENTS.md`: Expo Router with routes in `src/app/`; feature code outside `src/app/`; native config only through `app.json` and config plugins; Expo API checked against versioned docs.
- `src/features/README.md`: feature folder layout (components, hooks, services, utils, types, index).
- Expo Router docs: routes are files in `src/app/`; `router.replace` and `router.push` are used from route files.

## 6. Constraints

- **Platforms:** iOS and Android first; web should not crash but is not a target.
- **Native:** Google and Facebook sign-in need native SDKs and a development build. Expo Go cannot run them. Adding them requires config plugins and `app.json` entries.
- **Security:** passwords never logged; password reset does not reveal whether an email has an account; OTP codes are six digits and expire.
- **Accessibility:** labelled inputs, 44 pt touch targets, error text announced to screen readers, OTP field uses one-time-code autofill.
- **Privacy:** no credentials in source; the mock adapter is development-only.

## 7. Options considered

| Option | Summary | Pros | Cons |
|---|---|---|---|
| A. Firebase Auth | Email, phone OTP, Google, Facebook in one SDK | Mature, all four methods | Native modules, larger bundle, Google project setup |
| B. Supabase Auth | Email, phone OTP (SMS provider), OAuth | Open source, simple backend | Needs an own backend project; OTP needs an SMS provider |
| C. Auth0 / Clerk | Hosted identity | Fast to ship, managed UI options | Vendor cost and lock-in |
| D. Interface first (chosen now) | `AuthService` with a mock, real provider plugged in later | Unblocks UI and tests now; no lock-in | Real behavior not testable until a provider is chosen |

**Recommendation:** build option D now. Pick A or B once the team decides (section 11).

## 8. Design

### Routes (`src/app/`)

- `login.tsx`: renders `LoginScreen`; on success goes to `/`; "Forgot password" pushes `/forgot-password`.
- `forgot-password.tsx`: renders `ForgotPasswordScreen`; "Back to sign in" goes back.

### Feature module (`src/features/auth/`)

- `types.ts`: `AuthService` interface, `AuthError`, `Result<T>`, `Session`.
- `services/mockAuthService.ts`: development implementation with a demo account.
- `services/authService.ts`: exports the active service (currently the mock). This is the only file that changes when a provider is added.
- `utils/validation.ts`: pure validators for email, password, phone (E.164), and OTP.
- `hooks/useAuthAction.ts`: runs one service call and tracks pending, error, and success.
- `components/`: `TextField`, `PrimaryButton`, `MethodSwitch`, `EmailPasswordForm`, `PhoneOtpForm`, `SocialButtons`, `LoginScreen`, `ForgotPasswordScreen`.
- `index.ts`: public API (`LoginScreen`, `ForgotPasswordScreen`, `authService`, types).

### AuthService contract

```ts
interface AuthService {
  signInWithEmail(email: string, password: string): Promise<Result<Session>>;
  requestPhoneOtp(phone: string): Promise<Result<void>>;
  verifyPhoneOtp(phone: string, code: string): Promise<Result<Session>>;
  signInWithGoogle(): Promise<Result<Session>>;
  signInWithFacebook(): Promise<Result<Session>>;
  sendPasswordReset(email: string): Promise<Result<void>>;
}
```

Errors carry a stable `code` (`invalid-credentials`, `invalid-otp`, `otp-expired`, `network`, `not-configured`, `unknown`) and a user-safe `message`.

### State

- Each form owns its field values and field-level validation errors.
- Each service call is wrapped by `useAuthAction`: `idle` → `pending` → `idle` (success) or `error`.
- The screen owns the active method (email or phone) and the OTP step (enter phone → enter code).

### Error, loading, and empty states

- Field errors appear under the field; service errors appear above the submit button.
- Buttons are disabled while a request is pending; the label does not change size.
- Forgot password shows the same confirmation whether or not the email exists.

### Native / config impact

- None for email, phone, and the mock. Google and Facebook (phase 2) need config plugins, `app.json` entries, and a development build.

## 9. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Mock reaches production | Anyone can sign in with the demo account | `authService.ts` is the single switch; add a test that fails if the mock is used in a production build; document in the feature README |
| Provider choice changes the contract | UI rework | Contract is provider-neutral; forms do not import provider code |
| OTP abuse | SMS cost, brute force | Provider rate limits; 6-digit code with expiry; lock after failed attempts (server side) |
| Social SDK breaks Expo Go | Dev workflow blocked | Phase 2 requires a development build; documented in PR |

## 10. Implementation plan

1. **Design doc and feature README** (this file, `src/features/auth/README.md`).
2. **Types and validation**: `types.ts`, `utils/validation.ts`, unit tests.
3. **Service layer**: `mockAuthService.ts`, `authService.ts`, unit tests.
4. **Hook**: `useAuthAction.ts`, behavior tests (pending, success, error, unmount).
5. **Components**: `TextField`, `PrimaryButton`, `MethodSwitch`, `EmailPasswordForm`, `PhoneOtpForm`, `SocialButtons`.
6. **Screens**: `LoginScreen`, `ForgotPasswordScreen`, with component tests.
7. **Routes**: `src/app/login.tsx`, `src/app/forgot-password.tsx`.
8. **Public API**: `src/features/auth/index.ts`.
9. **Verify**: `npm run typecheck`, `npm run lint`, `npm run test:ci`, `npx expo-doctor`, iOS simulator run with screenshots of each state.
10. **PR**: using `.claude/references/pr-description.md`; CI must pass before merge.

**Phase 2 (after decision):** real `AuthService` implementation; Google and Facebook SDK integration; config plugins; development build; provider-specific tests.

## 11. Open questions

1. **Identity provider:** Firebase Auth, Supabase Auth, or another? (Owner: product/engineering.)
2. **Phone OTP delivery:** which SMS provider, and what country codes must be supported?
3. **Google and Facebook:** app registrations and client IDs needed. Who owns these accounts?
4. **Post-login destination:** the home route is currently the starter screen at `/`. What should users see after signing in?
5. **Bundle identifier:** `app.json` still uses `com.anonymous.notestream`; it must be replaced before store release.

## 12. Testing approach

- Unit: validators, mock service behavior, `useAuthAction` state transitions.
- Component: every form and screen, covering validation, success, error, pending, and tab switching.
- Manual on iOS simulator: each method's happy path and one error path, with screenshots.
- Regression: none (new feature).

## 13. Rollout

- Behind no flag; the login route is not linked from anywhere until the home flow exists.
- Ship to TestFlight/internal only until the real provider replaces the mock.
- Rollback: remove the two route files and the feature folder; no data migration.
