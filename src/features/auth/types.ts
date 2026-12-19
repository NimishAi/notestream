export type AuthErrorCode =
  | 'invalid-credentials'
  | 'invalid-otp'
  | 'otp-expired'
  | 'network'
  | 'not-configured'
  | 'unknown';

/** A user-safe error. `message` is shown to the user; never put secrets in it. */
export type AuthError = {
  code: AuthErrorCode;
  message: string;
};

export type Result<T> = { ok: true; value: T } | { ok: false; error: AuthError };

export type Session = {
  userId: string;
};

/**
 * Provider-neutral auth contract. Screens depend only on this interface;
 * the active implementation is chosen in `services/authService.ts`.
 */
export interface AuthService {
  signInWithEmail(email: string, password: string): Promise<Result<Session>>;
  requestPhoneOtp(phone: string): Promise<Result<void>>;
  verifyPhoneOtp(phone: string, code: string): Promise<Result<Session>>;
  signInWithGoogle(): Promise<Result<Session>>;
  signInWithFacebook(): Promise<Result<Session>>;
  /** Always resolves ok for a well-formed email, so the response never reveals whether an account exists. */
  sendPasswordReset(email: string): Promise<Result<void>>;
}
