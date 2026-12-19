import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { getEmailLoginErrors, hasErrors, type FieldErrors } from '../utils/validation';
import { FormError, PrimaryButton, TextField, colors } from './ui';

type Props = {
  onSubmit: (email: string, password: string) => void;
  onForgotPassword: () => void;
  pending: boolean;
  /** True while another sign-in method on the screen is running. */
  locked: boolean;
  error: string | null;
};

export function EmailPasswordForm({ onSubmit, onForgotPassword, pending, locked, error }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<'email' | 'password'>>({});

  const handleSubmit = () => {
    const errors = getEmailLoginErrors(email, password);
    setFieldErrors(errors);
    if (!hasErrors(errors)) {
      onSubmit(email.trim(), password);
    }
  };

  return (
    <>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        autoCapitalize="none"
        autoCorrect={false}
        error={fieldErrors.email}
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        textContentType="password"
        error={fieldErrors.password}
      />
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Forgot password"
        onPress={onForgotPassword}
        hitSlop={12}
        style={styles.forgot}
      >
        <Text style={styles.forgotText}>Forgot password?</Text>
      </Pressable>
      <FormError message={error} />
      <PrimaryButton
        label="Sign in"
        onPress={handleSubmit}
        loading={pending}
        disabled={pending || locked}
      />
    </>
  );
}

const styles = StyleSheet.create({
  forgot: {
    alignSelf: 'flex-end',
    minHeight: 44,
    justifyContent: 'center',
    marginBottom: 12,
  },
  forgotText: {
    color: colors.primary,
    fontSize: 15,
  },
});
