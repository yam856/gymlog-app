const { calculateWorkoutVolume } = require('../src/services/workoutService');

describe('calculateWorkoutVolume (business logic — Phase 5 / P5-1 coverage)', () => {
  it('returns 0 for an empty sets array', () => {
    expect(calculateWorkoutVolume([])).toBe(0);
  });

  it('returns 0 when no sets argument is provided', () => {
    expect(calculateWorkoutVolume()).toBe(0);
  });

  it('sums reps * weight across all sets', () => {
    const sets = [
      { reps: 10, weight: 50 }, // 500
      { reps: 8, weight: 60 }, // 480
      { reps: 5, weight: 100 }, // 500
    ];
    expect(calculateWorkoutVolume(sets)).toBe(1480);
  });

  it('handles sets with zero reps or zero weight without error', () => {
    const sets = [
      { reps: 0, weight: 50 },
      { reps: 10, weight: 0 },
    ];
    expect(calculateWorkoutVolume(sets)).toBe(0);
  });
});
