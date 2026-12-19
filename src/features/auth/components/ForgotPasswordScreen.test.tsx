import { fireEvent, render, screen } from '@testing-library/react-native';

import type { AuthService, Result } from '../types';
import { ForgotPasswordScreen } from './ForgotPasswordScreen';

const ok: Result<void> = { ok: true, value: undefined };

function makeService(sendPasswordReset = jest.fn(async () => ok)): AuthService {
  return {
    signInWithEmail: jest.fn(),
    requestPhoneOtp: jest.fn(),
    verifyPhoneOtp: jest.fn(),
    signInWithGoogle: jest.fn(),
    signInWithFacebook: jest.fn(),
    sendPasswordReset,
  } as unknown as AuthService;
}

describe('ForgotPasswordScreen', () => {
  it('rejects an invalid email without sending a reset', async () => {
    const service = makeService();
    await render(<ForgotPasswordScreen service={service} onBack={jest.fn()} />);

    await fireEvent.changeText(screen.getByLabelText('Email'), 'nope');
    await fireEvent.press(screen.getByRole('button', { name: 'Send reset link' }));

    expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
    expect(service.sendPasswordReset).not.toHaveBeenCalled();
  });

  it('sends the reset and shows the same confirmation for any valid email', async () => {
    const service = makeService();
    await render(<ForgotPasswordScreen service={service} onBack={jest.fn()} />);

    await fireEvent.changeText(screen.getByLabelText('Email'), 'nobody@example.com');
    await fireEvent.press(screen.getByRole('button', { name: 'Send reset link' }));

    expect(service.sendPasswordReset).toHaveBeenCalledWith('nobody@example.com');
    expect(
      await screen.findByText(/If an account exists for that email, we have sent a reset link/)
    ).toBeTruthy();
  });

  it('goes back when the user taps back to sign in', async () => {
    const onBack = jest.fn();
    await render(<ForgotPasswordScreen service={makeService()} onBack={onBack} />);

    await fireEvent.press(screen.getByRole('link', { name: 'Back to sign in' }));

    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
