/**
 * Shared constants / contract between client and server.
 *
 * This file is the single source of truth for enums and simple validation
 * constraints referenced by both the Express API (server/) and the React
 * app (client/). Keeping this in one place prevents silent field mismatches
 * (Phase 1 / P1-4 of the development plan).
 *
 * NOTE: Written in plain JS (CommonJS + ESM-friendly export shape) so it can
 * be consumed from both the Node server (CommonJS) and the Vite client (ESM)
 * without a build step. Vite supports named exports on CJS-interop for
 * simple object literals like this.
 */

const MUSCLE_GROUPS = [
  'chest',
  'back',
  'legs',
  'shoulders',
  'arms',
  'core',
  'full_body',
  'cardio',
  'other',
];

const EQUIPMENT_TYPES = [
  'barbell',
  'dumbbell',
  'machine',
  'bodyweight',
  'cable',
  'kettlebell',
  'other',
];

const WEIGHT_UNITS = ['kg', 'lb'];

const WORKOUT_STATUS = {
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
};

const VALIDATION = {
  SET: {
    MIN_REPS: 0,
    MIN_WEIGHT: 0,
    MIN_RPE: 1,
    MAX_RPE: 10,
    MAX_NOTES_LENGTH: 280,
  },
  WORKOUT: {
    MAX_NOTES_LENGTH: 500,
  },
  USER: {
    MIN_PASSWORD_LENGTH: 8,
    MAX_NAME_LENGTH: 60,
  },
};

const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
};

module.exports = {
  MUSCLE_GROUPS,
  EQUIPMENT_TYPES,
  WEIGHT_UNITS,
  WORKOUT_STATUS,
  VALIDATION,
  ERROR_CODES,
};
