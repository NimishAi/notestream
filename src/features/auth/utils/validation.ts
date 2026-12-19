export type FieldErrors<K extends string> = Partial<Record<K, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// E.164: a leading "+", a non-zero country code digit, then 6 to 14 digits.
const PHONE_PATTERN = /^\+[1-9]\d{6,14}$/;
const OTP_PATTERN = /^\d{6}$/;
const MIN_PASSWORD_LENGTH = 8;

export const isValidEmail = (value: string): boolean => EMAIL_PATTERN.test(value.trim());

export const isValidPhone = (value: string): boolean => PHONE_PATTERN.test(value.trim());

export const isValidOtp = (value: string): boolean => OTP_PATTERN.test(value.trim());

export const isValidPassword = (value: string): boolean => value.length >= MIN_PASSWORD_LENGTH;

export function getEmailLoginErrors(
  email: string,
  password: string
): FieldErrors<'email' | 'password'> {
  const errors: FieldErrors<'email' | 'password'> = {};
  if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!isValidPassword(password)) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return errors;
}

export function getPhoneErrors(phone: string): FieldErrors<'phone'> {
  return isValidPhone(phone)
    ? {}
    : { phone: 'Enter your number in international format, for example +14155550123.' };
}

export function getOtpErrors(code: string): FieldErrors<'code'> {
  return isValidOtp(code) ? {} : { code: 'Enter the 6-digit code we sent you.' };
}

export function getEmailOnlyErrors(email: string): FieldErrors<'email'> {
  return isValidEmail(email) ? {} : { email: 'Enter a valid email address.' };
}

export const hasErrors = (errors: Record<string, string | undefined>): boolean =>
  Object.values(errors).some(Boolean);
