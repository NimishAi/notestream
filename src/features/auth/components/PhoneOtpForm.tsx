import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { getOtpErrors, getPhoneErrors, hasErrors } from '../utils/validation';
import { FormError, PrimaryButton, TextField, colors } from './ui';

export type PhoneStep = { step: 'phone' } | { step: 'code'; phone: string };

type Props = {
  step: PhoneStep;
  onRequestCode: (phone: string) => void;
  onVerify: (phone: string, code: string) => void;
  onChangeNumber: () => void;
  pending: boolean;
  /** True while another sign-in method on the screen is running. */
  locked: boolean;
  error: string | null;
};

export function PhoneOtpForm({
  step,
  onRequestCode,
  onVerify,
  onChangeNumber,
  pending,
  locked,
  error,
}: Props) {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  // A field error belongs to the step that produced it, so it is only shown on that step.
  const [fieldErrorStep, setFieldErrorStep] = useState<PhoneStep['step']>('phone');
  const [fieldErrorMessage, setFieldErrorMessage] = useState<string | undefined>();
  const fieldError = fieldErrorStep === step.step ? fieldErrorMessage : undefined;
  const reportFieldError = (message: string | undefined) => {
    setFieldErrorStep(step.step);
    setFieldErrorMessage(message);
  };

  if (step.step === 'phone') {
    const handleRequest = () => {
      const errors = getPhoneErrors(phone);
      reportFieldError(errors.phone);
      if (!hasErrors(errors)) {
        onRequestCode(phone.trim());
      }
    };

    return (
      <>
        <TextField
          label="Phone number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          placeholder="+14155550123"
          error={fieldError}
        />
        <FormError message={error} />
        <PrimaryButton
          label="Send code"
          onPress={handleRequest}
          loading={pending}
          disabled={pending || locked}
        />
      </>
    );
  }

  const handleVerify = () => {
    const errors = getOtpErrors(code);
    reportFieldError(errors.code);
    if (!hasErrors(errors)) {
      onVerify(step.phone, code.trim());
    }
  };

  return (
    <>
      <Text style={styles.hint}>We sent a 6-digit code to {step.phone}.</Text>
      <TextField
        label="Code"
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
        error={fieldError}
      />
      <FormError message={error} />
      <PrimaryButton
        label="Verify and sign in"
        onPress={handleVerify}
        loading={pending}
        disabled={pending || locked}
      />
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Use a different number"
        onPress={onChangeNumber}
        style={styles.link}
      >
        <Text style={styles.linkText}>Use a different number</Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  hint: {
    color: colors.muted,
    fontSize: 15,
    marginBottom: 12,
  },
  link: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  linkText: {
    color: colors.primary,
    fontSize: 15,
  },
});
