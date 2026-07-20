const mongoose = require('mongoose');
const { validateSetInput } = require('../src/validators/setValidators');

const validExerciseId = new mongoose.Types.ObjectId().toString();

describe('validateSetInput (Phase 3 / P3-5, P3-6 mirrored server-side validation)', () => {
  it('accepts a fully valid set payload', () => {
    const errors = validateSetInput({
      exercise: validExerciseId,
      reps: 10,
      weight: 50,
      unit: 'kg',
      rpe: 8,
      notes: 'felt good',
    });
    expect(errors).toEqual([]);
  });

  it('rejects negative reps', () => {
    const errors = validateSetInput({
      exercise: validExerciseId,
      reps: -1,
      weight: 50,
    });
    expect(errors.some((e) => /reps/i.test(e))).toBe(true);
  });

  it('rejects negative weight', () => {
    const errors = validateSetInput({
      exercise: validExerciseId,
      reps: 10,
      weight: -20,
    });
    expect(errors.some((e) => /weight/i.test(e))).toBe(true);
  });

  it('rejects a missing/invalid exercise id', () => {
    const errors = validateSetInput({
      exercise: 'not-an-object-id',
      reps: 10,
      weight: 50,
    });
    expect(errors.some((e) => /exercise/i.test(e))).toBe(true);
  });

  it('rejects an out-of-range RPE', () => {
    const errors = validateSetInput({
      exercise: validExerciseId,
      reps: 10,
      weight: 50,
      rpe: 15,
    });
    expect(errors.some((e) => /RPE/i.test(e))).toBe(true);
  });

  it('allows partial validation for updates (only checks provided fields)', () => {
    const errors = validateSetInput({ reps: 5 }, { partial: true });
    expect(errors).toEqual([]);
  });

  it('still rejects invalid values on partial updates when provided', () => {
    const errors = validateSetInput({ reps: -5 }, { partial: true });
    expect(errors.some((e) => /reps/i.test(e))).toBe(true);
  });
});
