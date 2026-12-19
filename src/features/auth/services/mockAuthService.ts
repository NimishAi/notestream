import type { AuthService, Result, Session } from '../types';

/**
 * Development-only implementation. It has a single demo account and a fixed OTP,
 * and it reports social sign-in as not configured. Replace it with a real provider
 * in `authService.ts`; never ship this implementation to production users.
 */
export const DEMO_EMAIL = 'demo@example.com';
export const DEMO_PASSWORD = 'password123';
export const DEMO_OTP = '123456';

const ok = <T,>(value: T): Result<T> => ({ ok: true, value });
const fail = <T,>(code: 'invalid-credentials' | 'invalid-otp' | 'otp-expired' | 'not-configured', message: string): Result<T> => ({
  ok: false,
  error: { code, message },
});

export function createMockAuthService(): AuthService {
  const pendingOtps = new Map<string, string>();

  return {
    async signInWithEmail(email, password) {
      const matches =
        email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD;
      return matches
        ? ok<Session>({ userId: 'demo-user' })
        : fail<Session>('invalid-credentials', 'Email or password is incorrect.');
    },

    async requestPhoneOtp(phone) {
      pendingOtps.set(phone.trim(), DEMO_OTP);
      return ok(undefined);
    },

    async verifyPhoneOtp(phone, code) {
      const key = phone.trim();
      const expected = pendingOtps.get(key);
      if (expected === undefined) {
        return fail<Session>('otp-expired', 'That code has expired. Request a new one.');
      }
      if (code.trim() !== expected) {
        return fail<Session>('invalid-otp', 'That code is not correct.');
      }
      pendingOtps.delete(key);
      return ok<Session>({ userId: `phone:${key}` });
    },

    async signInWithGoogle() {
      return fail<Session>('not-configured', 'Google sign-in is not set up yet.');
    },

    async signInWithFacebook() {
      return fail<Session>('not-configured', 'Facebook sign-in is not set up yet.');
    },

    async sendPasswordReset() {
      // Same response whether or not the account exists.
      return ok(undefined);
    },
  };
}
