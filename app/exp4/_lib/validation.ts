/**
 * Pure validation module for BrightPath Academy (/exp4).
 * Intentionally contains zero React or DOM imports so it can be unit-tested directly.
 */

export interface ContactValues {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_REGEX = /^[+\d\s().-]+$/;

/**
 * Validates a single email address string.
 * Returns an error message string if invalid, or undefined if valid.
 */
export function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) {
    return "Please enter your email address.";
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return "Please enter a valid email address (e.g. name@example.com).";
  }
  return undefined;
}

/**
 * Validates an optional phone number only when a non-empty value is provided.
 */
function validateOptionalPhone(phone: string): string | undefined {
  const trimmed = phone.trim();
  if (!trimmed) {
    return undefined;
  }
  const digitsOnly = trimmed.replace(/\D/g, "");
  if (!PHONE_CHARS_REGEX.test(trimmed) || digitsOnly.length < 7 || digitsOnly.length > 15) {
    return "Please enter a valid phone number (7–15 digits) or leave this blank.";
  }
  return undefined;
}

/**
 * Validates all fields of the BrightPath Academy contact form.
 * Returns at most one error message per field.
 */
export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your full name.";
  }

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  const phoneError = validateOptionalPhone(values.phone);
  if (phoneError) {
    errors.phone = phoneError;
  }

  if (!values.subject.trim()) {
    errors.subject = "Please select a subject for your inquiry.";
  }

  const trimmedMessage = values.message.trim();
  if (!trimmedMessage) {
    errors.message = "Please enter a message.";
  } else if (trimmedMessage.length < 10) {
    errors.message = "Message must be at least 10 characters long.";
  }

  return errors;
}

/**
 * Returns true if the given errors record contains at least one non-empty error.
 */
export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some((msg) => Boolean(msg && msg.trim().length > 0));
}
