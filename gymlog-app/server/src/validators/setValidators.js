const mongoose = require('mongoose');
const { WEIGHT_UNITS, VALIDATION } = require('../../../shared/constants');

/**
 * Server-side validation for creating/updating a Set.
 * Mirrors the Mongoose schema constraints so we can reject bad input
 * with a clean 400 BEFORE hitting the database (Phase 3 / P3-5).
 */
function validateSetInput(body = {}, { partial = false } = {}) {
  const errors = [];
  const { exercise, reps, weight, unit, rpe, notes } = body;

  if (!partial || exercise !== undefined) {
    if (!exercise || !mongoose.Types.ObjectId.isValid(exercise)) {
      errors.push('A valid exercise id is required');
    }
  }

  if (!partial || reps !== undefined) {
    if (reps === undefined || reps === null) {
      errors.push('Reps is required');
    } else if (typeof reps !== 'number' || !Number.isInteger(reps)) {
      errors.push('Reps must be an integer');
    } else if (reps < VALIDATION.SET.MIN_REPS) {
      errors.push('Reps cannot be negative');
    }
  }

  if (!partial || weight !== undefined) {
    if (weight === undefined || weight === null) {
      errors.push('Weight is required');
    } else if (typeof weight !== 'number' || Number.isNaN(weight)) {
      errors.push('Weight must be a number');
    } else if (weight < VALIDATION.SET.MIN_WEIGHT) {
      errors.push('Weight cannot be negative');
    }
  }

  if (unit !== undefined && !WEIGHT_UNITS.includes(unit)) {
    errors.push(`Unit must be one of: ${WEIGHT_UNITS.join(', ')}`);
  }

  if (rpe !== undefined && rpe !== null) {
    if (
      typeof rpe !== 'number' ||
      rpe < VALIDATION.SET.MIN_RPE ||
      rpe > VALIDATION.SET.MAX_RPE
    ) {
      errors.push(
        `RPE must be a number between ${VALIDATION.SET.MIN_RPE} and ${VALIDATION.SET.MAX_RPE}`
      );
    }
  }

  if (notes !== undefined && notes !== null) {
    if (typeof notes !== 'string' || notes.length > VALIDATION.SET.MAX_NOTES_LENGTH) {
      errors.push(`Notes must be a string up to ${VALIDATION.SET.MAX_NOTES_LENGTH} characters`);
    }
  }

  return errors;
}

module.exports = { validateSetInput };
