import { createMockAuthService, DEMO_EMAIL, DEMO_OTP, DEMO_PASSWORD } from './mockAuthService';

describe('mock auth service', () => {
  it('signs in with the demo account', async () => {
    const auth = createMockAuthService();
    const result = await auth.signInWithEmail(DEMO_EMAIL, DEMO_PASSWORD);
    expect(result).toEqual({ ok: true, value: { userId: 'demo-user' } });
  });

  it('matches the email case-insensitively and ignores surrounding spaces', async () => {
    const auth = createMockAuthService();
    const result = await auth.signInWithEmail('  DEMO@example.com ', DEMO_PASSWORD);
    expect(result.ok).toBe(true);
  });

  it('rejects a wrong password with a safe message', async () => {
    const auth = createMockAuthService();
    const result = await auth.signInWithEmail(DEMO_EMAIL, 'wrong-password');
    expect(result).toEqual({
      ok: false,
      error: { code: 'invalid-credentials', message: 'Email or password is incorrect.' },
    });
  });

  it('verifies the OTP that was requested for the same number', async () => {
    const auth = createMockAuthService();
    await auth.requestPhoneOtp('+14155550123');
    const result = await auth.verifyPhoneOtp('+14155550123', DEMO_OTP);
    expect(result.ok).toBe(true);
  });

  it('rejects a wrong OTP', async () => {
    const auth = createMockAuthService();
    await auth.requestPhoneOtp('+14155550123');
    const result = await auth.verifyPhoneOtp('+14155550123', '000000');
    expect(result).toMatchObject({ ok: false, error: { code: 'invalid-otp' } });
  });

  it('reports an expired code when none was requested', async () => {
    const auth = createMockAuthService();
    const result = await auth.verifyPhoneOtp('+14155550123', DEMO_OTP);
    expect(result).toMatchObject({ ok: false, error: { code: 'otp-expired' } });
  });

  it('does not allow the same OTP to be used twice', async () => {
    const auth = createMockAuthService();
    await auth.requestPhoneOtp('+14155550123');
    await auth.verifyPhoneOtp('+14155550123', DEMO_OTP);
    const second = await auth.verifyPhoneOtp('+14155550123', DEMO_OTP);
    expect(second).toMatchObject({ ok: false, error: { code: 'otp-expired' } });
  });

  it('reports social sign-in as not configured', async () => {
    const auth = createMockAuthService();
    expect(await auth.signInWithGoogle()).toMatchObject({ ok: false, error: { code: 'not-configured' } });
    expect(await auth.signInWithFacebook()).toMatchObject({ ok: false, error: { code: 'not-configured' } });
  });

  it('reports success for password reset whether or not the account exists', async () => {
    const auth = createMockAuthService();
    expect((await auth.sendPasswordReset('nobody@example.com')).ok).toBe(true);
  });
});
