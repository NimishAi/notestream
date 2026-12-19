import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';

import { authService as defaultAuthService } from '../services/authService';
import { useAuthAction } from '../hooks/useAuthAction';
import { useSingleFlight } from '../hooks/useSingleFlight';
import type { AuthService, Result } from '../types';
import { EmailPasswordForm } from './EmailPasswordForm';
import { MethodSwitch, type LoginMethod } from './MethodSwitch';
import { PhoneOtpForm, type PhoneStep } from './PhoneOtpForm';
import { SocialButtons } from './SocialButtons';
import { colors } from './ui';

type Props = {
  onSignedIn: () => void;
  onForgotPassword: () => void;
  service?: AuthService;
};

export function LoginScreen({
  onSignedIn,
  onForgotPassword,
  service = defaultAuthService,
}: Props) {
  const [method, setMethod] = useState<LoginMethod>('email');
  const [phoneStep, setPhoneStep] = useState<PhoneStep>({ step: 'phone' });

  const signInWithEmail = useCallback(
    (email: string, password: string) => service.signInWithEmail(email, password),
    [service]
  );
  // Returns the phone number on success so the screen knows which number the code went to.
  const requestCode = useCallback(
    async (phone: string): Promise<Result<string>> => {
      const result = await service.requestPhoneOtp(phone);
      return result.ok ? { ok: true, value: phone } : result;
    },
    [service]
  );
  const verifyCode = useCallback(
    (phone: string, code: string) => service.verifyPhoneOtp(phone, code),
    [service]
  );
  const signInWithGoogle = useCallback(() => service.signInWithGoogle(), [service]);
  const signInWithFacebook = useCallback(() => service.signInWithFacebook(), [service]);

  // One lock for the whole screen: only one sign-in attempt runs at a time.
  const lock = useSingleFlight();
  const onPhoneStepSent = useCallback(
    (phone: string) => setPhoneStep({ step: 'code', phone }),
    []
  );

  const emailSignIn = useAuthAction(signInWithEmail, onSignedIn, lock);
  const codeRequest = useAuthAction(requestCode, onPhoneStepSent, lock);
  const codeVerify = useAuthAction(verifyCode, onSignedIn, lock);
  const google = useAuthAction(signInWithGoogle, onSignedIn, lock);
  const facebook = useAuthAction(signInWithFacebook, onSignedIn, lock);

  const anyPending =
    emailSignIn.pending ||
    codeRequest.pending ||
    codeVerify.pending ||
    google.pending ||
    facebook.pending;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text accessibilityRole="header" style={styles.title}>
          Sign in
        </Text>
        <Text style={styles.subtitle}>Welcome back to notestream.</Text>

        <MethodSwitch value={method} onChange={setMethod} />

        {method === 'email' ? (
          <EmailPasswordForm
            onSubmit={emailSignIn.run}
            onForgotPassword={onForgotPassword}
            pending={emailSignIn.pending}
            locked={anyPending}
            error={emailSignIn.error}
          />
        ) : (
          <PhoneOtpForm
            step={phoneStep}
            onRequestCode={codeRequest.run}
            onVerify={codeVerify.run}
            onChangeNumber={() => setPhoneStep({ step: 'phone' })}
            pending={codeRequest.pending || codeVerify.pending}
            locked={anyPending}
            error={codeRequest.error ?? codeVerify.error}
          />
        )}

        <SocialButtons
          onGoogle={google.run}
          onFacebook={facebook.run}
          pending={google.pending || facebook.pending}
          locked={anyPending}
          error={google.error ?? facebook.error}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    padding: 24,
    paddingTop: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 16,
    color: colors.muted,
    marginTop: 4,
    marginBottom: 20,
  },
});
