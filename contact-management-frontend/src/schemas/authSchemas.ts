import { z } from 'zod';

const PHONE_PATTERN = /^\+?\d{7,15}$/;

/** Mirrors the backend PhoneNormalizer: keep a leading '+', drop spaces, dashes, dots and brackets. */
export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  if (!/^\+?[0-9\s().-]+$/.test(trimmed)) {
    return trimmed;
  }
  const digits = trimmed.replace(/\D/g, '');
  return trimmed.startsWith('+') ? `+${digits}` : digits;
}

// One segment: a quoted string ("..." with escaped inner quotes/backslashes) or a plain atom
// (no dots, quotes or spaces).
const LOCAL_SEGMENT = /^(?:"(?:[^"\\]|\\.)*"|[A-Za-z0-9!#$%&'*+/=?^_`{|}~\u0080-\uFFFF-]+)$/;

/** Splits the local part on dots that are outside double quotes. */
function splitLocalPart(local: string): string[] {
  const segments: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < local.length; i++) {
    const ch = local.charAt(i);
    if (ch === '\\' && inQuotes) {
      current += ch + local.charAt(i + 1);
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
      current += ch;
    } else if (ch === '.' && !inQuotes) {
      segments.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  segments.push(current);
  return segments;
}

/** Each dot-separated segment must be a quoted string or a non-empty atom. */
function isValidLocalPart(local: string): boolean {
  return local.length > 0 && splitLocalPart(local).every((segment) => LOCAL_SEGMENT.test(segment));
}

/**
 * Same rule as the backend (one '@', no whitespace, a dot inside the domain), written without a
 * backtracking-prone regular expression.
 */
export function isValidEmail(value: string): boolean {
  if (value.length > 254 || /\s/.test(value)) {
    return false;
  }
  const parts = value.split('@');
  if (parts.length !== 2) {
    return false;
  }
  const [local, domain] = parts;
    const lastDot = domain.lastIndexOf('.');
  const domainLabelsOk = domain
    .split('.')
    .every((label) => label.length > 0 && !label.startsWith('-') && !label.endsWith('-'));
  return isValidLocalPart(local) && domainLabelsOk && lastDot > 0 && lastDot < domain.length - 1;
}

export const isValidPhone = (value: string): boolean => PHONE_PATTERN.test(normalizePhone(value));

const MAX_PASSWORD_BYTES = 72;

/** True when the password fits BCrypt's 72-byte UTF-8 limit (same rule as the backend). */
export function fitsPasswordByteLimit(value: string): boolean {
  return new TextEncoder().encode(value).length <= MAX_PASSWORD_BYTES;
}

export const PASSWORD_RULES = [
  {
    id: 'length',
    label: 'At least 8 characters (max 72 bytes)',
    test: (v: string) => v.length >= 8 && v.length <= 72 && fitsPasswordByteLimit(v),
  },
  { id: 'upper', label: 'One uppercase letter', test: (v: string) => /\p{Lu}/u.test(v) },
  { id: 'lower', label: 'One lowercase letter', test: (v: string) => /\p{Ll}/u.test(v) },
  { id: 'digit', label: 'One number', test: (v: string) => /\p{Nd}/u.test(v) },
  { id: 'symbol', label: 'One symbol', test: (v: string) => /[^\p{Lu}\p{Ll}\p{Nd}\s]/u.test(v) },
] as const;

export const passwordSchema = z
  .string()
  .min(1, 'Password is required')
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/\p{Lu}/u, 'Include at least one uppercase letter')
  .regex(/\p{Ll}/u, 'Include at least one lowercase letter')
  .regex(/\p{Nd}/u, 'Include at least one number')
  .regex(/[^\p{Lu}\p{Ll}\p{Nd}\s]/u, 'Include at least one symbol')
  .refine(fitsPasswordByteLimit, {
    message: 'Password must be at most 72 bytes (accented or special characters count as more than one)',
  });

export const phoneSchema = z
  .string()
  .trim()
  .min(1, 'Phone number is required')
  .refine(isValidPhone, { message: 'Enter a valid phone number (7-15 digits, optional leading +)' });

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, 'Email or phone number is required')
    .refine((value) => (value.includes('@') ? isValidEmail(value) : isValidPhone(value)), {
      message: 'Enter a valid email address or phone number',
    }),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean(),
});

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, 'First name is required').max(100, 'First name is too long'),
    lastName: z.string().trim().min(1, 'Last name is required').max(100, 'Last name is too long'),
    email: z
      .string()
      .trim()
      .min(1, 'Email is required')
      .refine(isValidEmail, { message: 'Enter a valid email address' }),
    phone: z
      .string()
      .trim()
      .min(1, 'Phone number is required')
      .refine(isValidPhone, { message: 'Enter a valid phone number (7-15 digits, optional leading +)' }),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    acceptTerms: z.boolean().refine((value) => value, { message: 'You must accept the terms to continue' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;