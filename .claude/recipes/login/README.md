# Login feature

Sign-in screen with email and password, phone number with a one-time code (OTP), Google and Facebook buttons, and a forgot-password screen.

**Status:** UI, validation, and tests are complete. Google and Facebook sign-in and the real identity provider are not set up yet, so those buttons show "not set up" errors. Design: [`docs/design/login.md`](../../../docs/design/login.md).

## What the user sees

1. **Sign in** (`/login`)
   - **Email tab:** email and password. "Forgot password?" opens the reset screen.
   - **Phone number tab:** enter a number in international format (for example `+14155550123`), tap **Send code**, enter the 6-digit code, then **Verify and sign in**. "Use a different number" goes back to the number step.
   - **Divider and social buttons:** "Continue with Google" and "Continue with Facebook".
   - On success the app goes to `/home` (a placeholder until the real home screen exists).
2. **Reset password** (`/forgot-password`)
   - Enter an email and tap **Send reset link**.
   - The confirmation is the same whether or not the account exists, so the screen never reveals which emails are registered.

## Where it lives

| Path | Purpose |
|---|---|
| `src/app/login.tsx` | Route. Wires navigation: success → `/home`, forgot password → `/forgot-password`. |
| `src/app/index.tsx` | Redirects `/` to `/login`. |
| `src/app/home.tsx` | Signed-in placeholder. |
| `src/app/forgot-password.tsx` | Route. Back button → previous screen. |
| `src/features/auth/index.ts` | Public API. Other code imports only from here. |
| `src/features/auth/types.ts` | `AuthService` contract, `Result<T>`, `AuthError`, `Session`. |
| `src/features/auth/services/authService.ts` | **The one place that picks the implementation.** Currently the mock. |
| `src/features/auth/services/mockAuthService.ts` | Development-only implementation with demo data. |
| `src/features/auth/utils/validation.ts` | Pure validators for email, password, phone (E.164), and the 6-digit code. |
| `src/features/auth/hooks/useAuthAction.ts` | Runs one service call and tracks pending and error state. Ignores results after unmount. |
| `src/features/auth/components/LoginScreen.tsx` | Sign-in screen. Holds the method tab and the OTP step. |
| `src/features/auth/components/ForgotPasswordScreen.tsx` | Reset screen. |
| `src/features/auth/components/EmailPasswordForm.tsx` | Email and password form with field validation. |
| `src/features/auth/components/PhoneOtpForm.tsx` | Phone step and code step. |
| `src/features/auth/components/SocialButtons.tsx` | Google and Facebook buttons. |
| `src/features/auth/components/MethodSwitch.tsx` | Email / phone tab switch. |
| `src/features/auth/components/ui.tsx` | Shared `TextField`, `PrimaryButton`, `FormError`, colors. |

## Demo data (development only)

| Method | Input that works |
|---|---|
| Email and password | `demo@example.com` / `password123` |
| Phone code | Any valid number, then code `123456` |
| Google / Facebook | Always shows "not set up yet" |
| Forgot password | Any valid email shows the confirmation |

**Production builds never accept these.** `services/authService.ts` selects the demo mock only when `__DEV__` is true. In a release build every call returns a `not-configured` error. The test `services/authService.test.ts` checks both cases.

## Sign-in concurrency

- One lock is shared by all sign-in actions on the login screen (`useSingleFlight`). While one request runs, the other methods' buttons are disabled and any call that gets through is ignored.
- A double tap on the same button cannot start two requests: the lock is taken synchronously.
- The phone step's field errors are shown only on the step that produced them.

## How to try it

```bash
npx expo run:ios --device <simulator-id>   # first build, or after native or app.json changes
npx expo start                             # after that, JavaScript changes reload
```

Open the login route in the app. Deep link: `notestream://login` (scheme set in `app.json`). It works on a build made after the native project was regenerated (`npx expo prebuild --platform ios --clean`). The app also opens on `/login` because `/` redirects there.

## How to change it

### Replace the mock with a real provider

1. Implement the `AuthService` interface from `types.ts` in a new file, for example `services/firebaseAuthService.ts`. Map provider errors to `AuthError` codes; keep messages user-safe.
2. In `services/authService.ts`, return the real service in the production branch (replacing `createUnconfiguredAuthService()`). Keep the development branch on the mock if you still want demo data there. Update `services/authService.test.ts` to match.
3. Do not change the screens. They depend only on the interface.
4. Update the demo table above and the tests that assume demo values (`mockAuthService.test.ts`). The screen tests inject their own fake service and need no change.

### Add or change a validation rule

1. Edit the function in `utils/validation.ts`.
2. Add or update a case in `utils/validation.test.ts`.
3. Check that the message shown under the field still reads well.

### Add a sign-in method

1. Add the method to `AuthService` in `types.ts` and to the mock.
2. Add a button or tab in `components/`, using `useAuthAction` for its state.
3. Add a component test in `LoginScreen.test.tsx` and a unit test in the mock test file.

## How to test it

```bash
npm run typecheck     # TypeScript
npm run lint          # ESLint
npm run test:ci       # Jest
```

| Test file | Covers |
|---|---|
| `utils/validation.test.ts` | Email, password, phone, and code rules. |
| `services/mockAuthService.test.ts` | Demo sign-in, OTP request and verify, expired and reused codes, social not-set-up, reset. |
| `components/LoginScreen.test.tsx` | Default view, field errors, sign-in success and failure, phone flow, OTP verify, social error, a second method blocked while one is in flight, forgot-password navigation. |
| `hooks/useAuthAction.test.tsx` | Double call ignored, lock shared across actions, lock released after success and failure. |
| `services/authService.test.ts` | Demo mock in development; `not-configured` for all calls in production. |
| `components/ForgotPasswordScreen.test.tsx` | Validation, the reset confirmation, back navigation. |

Tests inject a fake `AuthService` through the `service` prop, so screen tests never touch the mock.

**Testing Library note:** `render` is async in v14. Use `await render(...)`, `await fireEvent...`, and `screen` queries. Tab names use the `accessibilityLabel` (for example "Sign in with phone number"), which keeps them distinct from the field labels.

## Accessibility

- Every input has a label; errors are announced (`accessibilityLiveRegion`).
- Buttons and tabs have roles and state (`disabled`, `busy`, `selected`).
- Touch targets are at least 44 pt tall.
- The code field uses one-time-code autofill (`textContentType="oneTimeCode"`).

## Known gaps and open decisions

- **Auth provider:** not chosen. Options and the recommendation are in the design doc.
- **Google and Facebook:** need client IDs, native SDKs, config plugins, and a development build. Expo Go cannot run them.
- **After sign-in:** the user goes to `/home`, a placeholder that says "You are signed in". `/` redirects to `/login`. No session is kept between launches.
- **Route guards:** nothing redirects signed-out users to `/login` yet.
- **Bundle identifier:** `com.anonymous.notestream` must be replaced before store release.
- **Security:** rate limiting and attempt lockout for OTP and password must be done on the server when the provider is added.
