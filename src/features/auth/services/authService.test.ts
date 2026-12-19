import type { AuthService } from '../types';

// React Native declares __DEV__ at runtime; each case sets it before loading the module.
const devGlobal = globalThis as unknown as { __DEV__: boolean };

/** Loads a fresh copy of the module so the `__DEV__` value is read for this case. */
function loadAuthService(isDev: boolean): AuthService {
  devGlobal.__DEV__ = isDev;
  let loaded: AuthService | undefined;
  jest.isolateModules(() => {
    // require (not import) is needed so isolateModules gives a fresh copy per case.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    loaded = require('./authService').authService as AuthService;
  });
  if (!loaded) {
    throw new Error('authService did not load');
  }
  return loaded;
}

describe('authService selection', () => {
  const originalDev = devGlobal.__DEV__;

  afterEach(() => {
    devGlobal.__DEV__ = originalDev;
  });

  it('uses the demo mock in development', async () => {
    const authService = loadAuthService(true);

    const result = await authService.signInWithEmail('demo@example.com', 'password123');

    expect(result.ok).toBe(true);
  });

  it('never accepts the demo account in production builds', async () => {
    const authService = loadAuthService(false);

    const email = await authService.signInWithEmail('demo@example.com', 'password123');
    const otp = await authService.verifyPhoneOtp('+14155550123', '123456');

    expect(email).toMatchObject({ ok: false, error: { code: 'not-configured' } });
    expect(otp).toMatchObject({ ok: false, error: { code: 'not-configured' } });
  });
});
