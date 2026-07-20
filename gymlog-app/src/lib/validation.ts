/**
 * Centralized, framework-agnostic validation helpers used by both
 * client-side forms and server-side API route handlers, ensuring a single
 * source of truth for validation rules (Phase 0 requirement: unified
 * validation layer).
 */

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface SetFormValues {
  reps: string | number;
  weight: string | number;
  unit: 'kg' | 'lb';
  rpe?: string | number | null;
}

const MIN_REPS = 1;
const MAX_REPS = 100;
const MIN_WEIGHT = 0;
const MAX_WEIGHT = 1000;
const MIN_RPE = 1;
const MAX_RPE = 10;

export function validateSetInput(values: SetFormValues): ValidationResult {
  const errors: Record<string, string> = {};

  const reps = Number(values.reps);
  if (values.reps === '' || values.reps === null || Number.isNaN(reps)) {
    errors.reps = 'Reps is required.';
  } else if (reps < MIN_REPS || reps > MAX_REPS) {
    errors.reps = `Reps must be between ${MIN_REPS} and ${MAX_REPS}.`;
  } else if (!Number.isInteger(reps)) {
    errors.reps = 'Reps must be a whole number.';
  }

  const weight = Number(values.weight);
  if (values.weight === '' || values.weight === null || Number.isNaN(weight)) {
    errors.weight = 'Weight is required.';
  } else if (weight < MIN_WEIGHT || weight > MAX_WEIGHT) {
    errors.weight = `Weight must be between ${MIN_WEIGHT} and ${MAX_WEIGHT}.`;
  }

  if (values.rpe !== undefined && values.rpe !== null && values.rpe !== '') {
    const rpe = Number(values.rpe);
    if (Number.isNaN(rpe) || rpe < MIN_RPE || rpe > MAX_RPE) {
      errors.rpe = `RPE must be between ${MIN_RPE} and ${MAX_RPE}.`;
    }
  }

  if (values.unit !== 'kg' && values.unit !== 'lb') {
    errors.unit = 'Unit must be kg or lb.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export interface AuthFormValues {
  email: string;
  password: string;
  name?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegisterInput(values: AuthFormValues): ValidationResult {
  const errors: Record<string, string> = {};

  if (!values.email || !EMAIL_REGEX.test(values.email)) {
    errors.email = 'A valid email address is required.';
  }

  if (!values.password || values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }

  if (!values.name || values.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateLoginInput(values: Pick<AuthFormValues, 'email' | 'password'>): ValidationResult {
  const errors: Record<string, string> = {};

  if (!values.email || !EMAIL_REGEX.test(values.email)) {
    errors.email = 'A valid email address is required.';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
