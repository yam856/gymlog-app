const { MUSCLE_GROUPS, EQUIPMENT_TYPES } = require('../../../shared/constants');

function validateExerciseInput(body = {}) {
  const errors = [];
  const { name, muscleGroup, equipment } = body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.push('Exercise name is required');
  }

  if (!muscleGroup || !MUSCLE_GROUPS.includes(muscleGroup)) {
    errors.push(`muscleGroup must be one of: ${MUSCLE_GROUPS.join(', ')}`);
  }

  if (equipment !== undefined && !EQUIPMENT_TYPES.includes(equipment)) {
    errors.push(`equipment must be one of: ${EQUIPMENT_TYPES.join(', ')}`);
  }

  return errors;
}

module.exports = { validateExerciseInput };
