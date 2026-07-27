import {
  buildSuggestedPlan,
  classifyWorkoutPattern,
  startOfTrainingWeek,
  suggestNextPattern,
  type PlanCandidateExercise
} from '../planner';

describe('classifyWorkoutPattern', () => {
  it('returns the majority primary pattern', () => {
    expect(classifyWorkoutPattern(['chest', 'chest', 'triceps', 'back'])).toBe('push');
    expect(classifyWorkoutPattern(['back', 'back', 'biceps', 'chest'])).toBe('pull');
    expect(classifyWorkoutPattern(['legs', 'glutes'])).toBe('legs');
  });

  it('ignores non-primary groups and returns null when none remain', () => {
    expect(classifyWorkoutPattern(['cardio', 'core', 'full_body'])).toBeNull();
    expect(classifyWorkoutPattern([])).toBeNull();
  });

  it('breaks ties deterministically in rotation order', () => {
    expect(classifyWorkoutPattern(['chest', 'back'])).toBe('push');
  });
});

describe('suggestNextPattern', () => {
  it('starts the split with push when nothing was trained', () => {
    expect(suggestNextPattern([])).toBe('push');
  });

  it('advances the rotation from the most recent session', () => {
    expect(suggestNextPattern([{ startedAt: '2026-07-27T10:00:00Z', pattern: 'push' }])).toBe('pull');
    expect(suggestNextPattern([{ startedAt: '2026-07-27T10:00:00Z', pattern: 'pull' }])).toBe('legs');
  });

  it('picks up a pattern missed earlier in the week rather than skipping it', () => {
    // Trained push, then legs — pull was skipped and should come back next.
    const next = suggestNextPattern([
      { startedAt: '2026-07-25T10:00:00Z', pattern: 'push' },
      { startedAt: '2026-07-27T10:00:00Z', pattern: 'legs' }
    ]);
    expect(next).toBe('pull');
  });

  it('wraps into a second round once all patterns are covered', () => {
    const next = suggestNextPattern([
      { startedAt: '2026-07-24T10:00:00Z', pattern: 'push' },
      { startedAt: '2026-07-25T10:00:00Z', pattern: 'pull' },
      { startedAt: '2026-07-26T10:00:00Z', pattern: 'legs' }
    ]);
    expect(next).toBe('push');
  });

  it('ignores unclassifiable (cardio-only) sessions', () => {
    const next = suggestNextPattern([
      { startedAt: '2026-07-27T10:00:00Z', pattern: null },
      { startedAt: '2026-07-26T10:00:00Z', pattern: 'push' }
    ]);
    expect(next).toBe('pull');
  });
});

describe('startOfTrainingWeek', () => {
  it('snaps back to Monday midnight', () => {
    // 2026-07-28 is a Tuesday.
    const start = startOfTrainingWeek(new Date(2026, 6, 28, 15, 30));
    expect(start.getDay()).toBe(1);
    expect(start.getDate()).toBe(27);
    expect(start.getHours()).toBe(0);
  });

  it('treats Sunday as the end of the current week', () => {
    // 2026-08-02 is a Sunday -> week started Monday 2026-07-27.
    const start = startOfTrainingWeek(new Date(2026, 7, 2, 9, 0));
    expect(start.getDate()).toBe(27);
    expect(start.getMonth()).toBe(6);
  });
});

const CATALOG: PlanCandidateExercise[] = [
  { id: 'bench', name: 'Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell', category: 'compound' },
  { id: 'fly', name: 'Dumbbell Fly', muscleGroup: 'chest', equipment: 'dumbbell', category: 'isolation' },
  { id: 'ohp', name: 'Overhead Press', muscleGroup: 'shoulders', equipment: 'barbell', category: 'compound' },
  { id: 'lateral', name: 'Lateral Raise', muscleGroup: 'shoulders', equipment: 'dumbbell', category: 'isolation' },
  { id: 'pushdown', name: 'Triceps Pushdown', muscleGroup: 'triceps', equipment: 'cable', category: 'isolation' },
  { id: 'squat', name: 'Back Squat', muscleGroup: 'legs', equipment: 'barbell', category: 'compound' },
  { id: 'row', name: 'Barbell Row', muscleGroup: 'back', equipment: 'barbell', category: 'compound' }
];

describe('buildSuggestedPlan', () => {
  const now = new Date(2026, 6, 28);

  it('only includes exercises belonging to the target pattern', () => {
    const plan = buildSuggestedPlan({ pattern: 'push', catalog: CATALOG, now });
    expect(plan.map((e) => e.id)).not.toContain('squat');
    expect(plan.map((e) => e.id)).not.toContain('row');
  });

  it('spreads picks across the pattern muscle groups', () => {
    const plan = buildSuggestedPlan({ pattern: 'push', catalog: CATALOG, targetCount: 3, now });
    const groups = plan.map((e) => e.muscleGroup);
    expect(new Set(groups).size).toBe(3);
  });

  it('respects targetCount and excluded ids', () => {
    const plan = buildSuggestedPlan({
      pattern: 'push',
      catalog: CATALOG,
      targetCount: 2,
      excludeExerciseIds: ['bench'],
      now
    });
    expect(plan).toHaveLength(2);
    expect(plan.map((e) => e.id)).not.toContain('bench');
  });

  it('prefers exercises the user has actually performed before', () => {
    const plan = buildSuggestedPlan({
      pattern: 'push',
      catalog: CATALOG,
      usage: [{ exerciseId: 'fly', timesPerformed: 12, lastPerformedAt: '2026-07-10T10:00:00Z' }],
      targetCount: 1,
      now
    });
    expect(plan[0]?.id).toBe('fly');
  });

  it('deprioritizes something trained in the last two days', () => {
    const plan = buildSuggestedPlan({
      pattern: 'push',
      catalog: CATALOG,
      usage: [
        { exerciseId: 'fly', timesPerformed: 3, lastPerformedAt: new Date(2026, 6, 27, 12).toISOString() },
        { exerciseId: 'bench', timesPerformed: 3, lastPerformedAt: new Date(2026, 6, 20, 12).toISOString() }
      ],
      targetCount: 1,
      now
    });
    expect(plan[0]?.id).toBe('bench');
  });

  it('returns an empty plan for a non-positive target', () => {
    expect(buildSuggestedPlan({ pattern: 'push', catalog: CATALOG, targetCount: 0, now })).toEqual([]);
  });
});
