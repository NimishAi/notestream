import { fireEvent, render, screen } from '@testing-library/react-native';

import type { AuthService, Result, Session } from '../types';
import { LoginScreen } from './LoginScreen';

const ok = <T,>(value: T): Result<T> => ({ ok: true, value });
const fail = <T,>(message: string): Result<T> => ({
  ok: false,
  error: { code: 'invalid-credentials', message },
});

function makeService(overrides: Partial<AuthService> = {}): AuthService {
  return {
    signInWithEmail: jest.fn(async () => ok<Session>({ userId: 'u1' })),
    requestPhoneOtp: jest.fn(async () => ok(undefined)),
    verifyPhoneOtp: jest.fn(async () => ok<Session>({ userId: 'u2' })),
    signInWithGoogle: jest.fn(async () => fail<Session>('Google is not set up.')),
    signInWithFacebook: jest.fn(async () => fail<Session>('Facebook is not set up.')),
    sendPasswordReset: jest.fn(async () => ok(undefined)),
    ...overrides,
  };
}

describe('LoginScreen', () => {
  it('shows the email method, social options, and forgot password by default', async () => {
    await render(
      <LoginScreen service={makeService()} onSignedIn={jest.fn()} onForgotPassword={jest.fn()} />
    );

    expect(screen.getByLabelText('Email')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with Facebook' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Forgot password' })).toBeTruthy();
  });

  it('shows field errors and does not call the service for invalid input', async () => {
    const service = makeService();
    await render(
      <LoginScreen service={service} onSignedIn={jest.fn()} onForgotPassword={jest.fn()} />
    );

    await fireEvent.changeText(screen.getByLabelText('Email'), 'not-an-email');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'short');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
    expect(screen.getByText('Password must be at least 8 characters.')).toBeTruthy();
    expect(service.signInWithEmail).not.toHaveBeenCalled();
  });

  it('signs in with valid credentials and calls onSignedIn', async () => {
    const service = makeService();
    const onSignedIn = jest.fn();
    await render(
      <LoginScreen service={service} onSignedIn={onSignedIn} onForgotPassword={jest.fn()} />
    );

    await fireEvent.changeText(screen.getByLabelText('Email'), 'demo@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'password123');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(service.signInWithEmail).toHaveBeenCalledWith('demo@example.com', 'password123');
    expect(onSignedIn).toHaveBeenCalledTimes(1);
  });

  it('shows the service error message and stays on the screen', async () => {
    const service = makeService({
      signInWithEmail: jest.fn(async () => fail<Session>('Email or password is incorrect.')),
    });
    const onSignedIn = jest.fn();
    await render(
      <LoginScreen service={service} onSignedIn={onSignedIn} onForgotPassword={jest.fn()} />
    );

    await fireEvent.changeText(screen.getByLabelText('Email'), 'demo@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'wrong-password');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Email or password is incorrect.')).toBeTruthy();
    expect(onSignedIn).not.toHaveBeenCalled();
  });

  it('switches to phone sign-in and moves from number to code entry', async () => {
    const service = makeService();
    await render(
      <LoginScreen service={service} onSignedIn={jest.fn()} onForgotPassword={jest.fn()} />
    );

    await fireEvent.press(screen.getByRole('tab', { name: 'Sign in with phone number' }));
    await fireEvent.changeText(screen.getByLabelText('Phone number'), '+14155550123');
    await fireEvent.press(screen.getByRole('button', { name: 'Send code' }));

    expect(service.requestPhoneOtp).toHaveBeenCalledWith('+14155550123');
    expect(await screen.findByLabelText('Code')).toBeTruthy();
    expect(screen.getByText('We sent a 6-digit code to +14155550123.')).toBeTruthy();
  });

  it('verifies the OTP and calls onSignedIn', async () => {
    const service = makeService();
    const onSignedIn = jest.fn();
    await render(
      <LoginScreen service={service} onSignedIn={onSignedIn} onForgotPassword={jest.fn()} />
    );

    await fireEvent.press(screen.getByRole('tab', { name: 'Sign in with phone number' }));
    await fireEvent.changeText(screen.getByLabelText('Phone number'), '+14155550123');
    await fireEvent.press(screen.getByRole('button', { name: 'Send code' }));
    await fireEvent.changeText(await screen.findByLabelText('Code'), '123456');
    await fireEvent.press(screen.getByRole('button', { name: 'Verify and sign in' }));

    expect(service.verifyPhoneOtp).toHaveBeenCalledWith('+14155550123', '123456');
    expect(onSignedIn).toHaveBeenCalledTimes(1);
  });

  it('rejects an invalid phone number without calling the service', async () => {
    const service = makeService();
    await render(
      <LoginScreen service={service} onSignedIn={jest.fn()} onForgotPassword={jest.fn()} />
    );

    await fireEvent.press(screen.getByRole('tab', { name: 'Sign in with phone number' }));
    await fireEvent.changeText(screen.getByLabelText('Phone number'), '555');
    await fireEvent.press(screen.getByRole('button', { name: 'Send code' }));

    expect(screen.getByText(/Enter your number in international format/)).toBeTruthy();
    expect(service.requestPhoneOtp).not.toHaveBeenCalled();
  });

  it('shows a social sign-in error when the provider is not configured', async () => {
    await render(
      <LoginScreen service={makeService()} onSignedIn={jest.fn()} onForgotPassword={jest.fn()} />
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Continue with Google' }));

    expect(await screen.findByText('Google is not set up.')).toBeTruthy();
  });

  it('blocks a second sign-in method while one is in flight', async () => {
    const service = makeService({
      signInWithEmail: jest.fn(() => new Promise<Result<Session>>(() => {})),
    });
    await render(
      <LoginScreen service={service} onSignedIn={jest.fn()} onForgotPassword={jest.fn()} />
    );

    await fireEvent.changeText(screen.getByLabelText('Email'), 'demo@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'password123');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continue with Google' }));

    expect(service.signInWithEmail).toHaveBeenCalledTimes(1);
    expect(service.signInWithGoogle).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeDisabled();
  });

  it('opens forgot password', async () => {
    const onForgotPassword = jest.fn();
    await render(
      <LoginScreen service={makeService()} onSignedIn={jest.fn()} onForgotPassword={onForgotPassword} />
    );

    await fireEvent.press(screen.getByRole('link', { name: 'Forgot password' }));

    expect(onForgotPassword).toHaveBeenCalledTimes(1);
  });
});
