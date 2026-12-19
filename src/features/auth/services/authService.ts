import type { AuthService, Result } from '../types';
import { createMockAuthService } from './mockAuthService';

const notConfigured = <T>(what: string): Result<T> => ({
  ok: false,
  error: { code: 'not-configured', message: `${what} is not available yet.` },
});

/**
 * Used in production builds until a real provider is wired in. It accepts no credentials,
 * so the development demo account can never sign in to a release build.
 */
export function createUnconfiguredAuthService(): AuthService {
  return {
    signInWithEmail: async () => notConfigured('Email sign-in'),
    requestPhoneOtp: async () => notConfigured('Phone sign-in'),
    verifyPhoneOtp: async () => notConfigured('Phone sign-in'),
    signInWithGoogle: async () => notConfigured('Google sign-in'),
    signInWithFacebook: async () => notConfigured('Facebook sign-in'),
    sendPasswordReset: async () => notConfigured('Password reset'),
  };
}

/**
 * The single place that chooses the auth implementation.
 * - Development: the demo mock, so screens can be exercised without a backend.
 * - Production: the unconfigured service, until the real provider replaces it here.
 */
export const authService: AuthService = __DEV__
  ? createMockAuthService()
  : createUnconfiguredAuthService();
