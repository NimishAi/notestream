import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { useAuthAction } from '../hooks/useAuthAction';
import { authService as defaultAuthService } from '../services/authService';
import type { AuthService } from '../types';
import { getEmailOnlyErrors, hasErrors } from '../utils/validation';
import { FormError, PrimaryButton, TextField, colors } from './ui';

type Props = {
  onBack: () => void;
  service?: AuthService;
};

export function ForgotPasswordScreen({ onBack, service = defaultAuthService }: Props) {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [sent, setSent] = useState(false);

  const sendReset = useCallback(
    (address: string) => service.sendPasswordReset(address),
    [service]
  );
  const reset = useAuthAction(sendReset, () => setSent(true));

  const handleSubmit = () => {
    const errors = getEmailOnlyErrors(email);
    setFieldError(errors.email);
    if (!hasErrors(errors)) {
      reset.run(email.trim());
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={styles.title}>
          Reset password
        </Text>

        {sent ? (
          <>
            <Text accessibilityLiveRegion="polite" style={styles.body}>
              If an account exists for that email, we have sent a reset link. Check your inbox.
            </Text>
            <PrimaryButton label="Back to sign in" onPress={onBack} />
          </>
        ) : (
          <>
            <Text style={styles.body}>Enter the email you use for notestream and we will send a reset link.</Text>
            <TextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              autoCapitalize="none"
              autoCorrect={false}
              error={fieldError}
            />
            <FormError message={reset.error} />
            <PrimaryButton label="Send reset link" onPress={handleSubmit} loading={reset.pending} disabled={reset.pending} />
            <Pressable accessibilityRole="link" accessibilityLabel="Back to sign in" onPress={onBack} style={styles.back}>
              <Text style={styles.backText}>Back to sign in</Text>
            </Pressable>
          </>
        )}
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
    gap: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  body: {
    fontSize: 16,
    color: colors.muted,
    marginBottom: 16,
  },
  back: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  backText: {
    color: colors.primary,
    fontSize: 15,
  },
});
