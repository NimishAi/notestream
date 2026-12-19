import {
  getEmailLoginErrors,
  getOtpErrors,
  getPhoneErrors,
  isValidEmail,
  isValidOtp,
  isValidPassword,
  isValidPhone,
} from './validation';

describe('isValidEmail', () => {
  it.each(['a@b.co', ' user@example.com '])('accepts %p', (value) => {
    expect(isValidEmail(value)).toBe(true);
  });

  it.each(['', 'no-at-sign', 'a@b', 'a b@c.com', '@example.com'])('rejects %p', (value) => {
    expect(isValidEmail(value)).toBe(false);
  });
});

describe('isValidPassword', () => {
  it('requires at least 8 characters', () => {
    expect(isValidPassword('1234567')).toBe(false);
    expect(isValidPassword('12345678')).toBe(true);
  });
});

describe('isValidPhone', () => {
  it.each(['+14155550123', '+442071838750'])('accepts E.164 number %p', (value) => {
    expect(isValidPhone(value)).toBe(true);
  });

  it.each(['4155550123', '+0123456789', '+1 415 555 0123', '+12', ''])('rejects %p', (value) => {
    expect(isValidPhone(value)).toBe(false);
  });
});

describe('isValidOtp', () => {
  it('accepts exactly six digits', () => {
    expect(isValidOtp('123456')).toBe(true);
    expect(isValidOtp('12345')).toBe(false);
    expect(isValidOtp('12345a')).toBe(false);
  });
});

describe('getEmailLoginErrors', () => {
  it('returns no errors for valid input', () => {
    expect(getEmailLoginErrors('demo@example.com', 'password123')).toEqual({});
  });

  it('returns a message per invalid field', () => {
    const errors = getEmailLoginErrors('bad', 'short');
    expect(errors.email).toBeDefined();
    expect(errors.password).toBeDefined();
  });
});

describe('getPhoneErrors and getOtpErrors', () => {
  it('returns no error for valid values', () => {
    expect(getPhoneErrors('+14155550123')).toEqual({});
    expect(getOtpErrors('123456')).toEqual({});
  });

  it('returns a message for invalid values', () => {
    expect(getPhoneErrors('555')).toHaveProperty('phone');
    expect(getOtpErrors('12')).toHaveProperty('code');
  });
});
