import {
  E1RM_MAX_REPS,
  computeE1rmSeries,
  computePatternSummaries,
  computePatternVolumeByWeek,
  computeRelativeVolumeProgression,
  estimateOneRepMax,
  selectAnchorLifts,
  type AnalyticsSet
} from '../progressAnalytics';
import { startOfTrainingWeek } from '../planner';

/**
 * `weekKey` in the implementation derives its label from `startOfTrainingWeek`,
 * which works in local time. Deriving expectations the same way keeps these
 * assertions correct in any timezone rather than only in UTC.
 */
function expectedWeekKey(date: string): string {
  return startOfTrainingWeek(date).toISOString().slice(0, 10);
}

/** Local-time midday timestamps — far enough from midnight to avoid TZ edge shifts. */
const WEEK_1 = '2026-06-01T12:00:00';
const WEEK_2 = '2026-06-08T12:00:00';
const WEEK_3 = '2026-06-15T12:00:00';

function set(overrides: Partial<AnalyticsSet> = {}): AnalyticsSet {
  return {
    completedAt: WEEK_1,
    reps: 5,
    weight: 100,
    unit: 'kg',
    exerciseId: 'bench',
    exerciseName: 'Bench Press',
    muscleGroup: 'chest',
    category: 'compound',
    ...overrides
  };
}

describe('estimateOneRepMax', () => {
  it('applies the Epley formula', () => {
    // 100 * (1 + 5/30) = 116.66..
    expect(estimateOneRepMax(100, 5)).toBeCloseTo(116.667, 3);
    expect(estimateOneRepMax(60, 10)).toBeCloseTo(80, 5);
  });

  it('returns the raw load for a true single', () => {
    expect(estimateOneRepMax(140, 1)).toBeCloseTo(140 * (1 + 1 / 30), 5);
  });

  it('rejects loads the formula cannot model', () => {
    expect(estimateOneRepMax(0, 5)).toBeNull();
    expect(estimateOneRepMax(-20, 5)).toBeNull();
    expect(estimateOneRepMax(Number.NaN, 5)).toBeNull();
    expect(estimateOneRepMax(Number.POSITIVE_INFINITY, 5)).toBeNull();
  });

  it('rejects rep counts outside the valid range', () => {
    expect(estimateOneRepMax(100, 0)).toBeNull();
    expect(estimateOneRepMax(100, -3)).toBeNull();
    expect(estimateOneRepMax(100, E1RM_MAX_REPS + 1)).toBeNull();
    expect(estimateOneRepMax(100, 5.5)).toBeNull();
  });

  it('accepts the rep-range boundaries', () => {
    expect(estimateOneRepMax(100, 1)).not.toBeNull();
    expect(estimateOneRepMax(100, E1RM_MAX_REPS)).not.toBeNull();
  });
});

describe('computeE1rmSeries', () => {
  it('keeps only the best e1RM per day, ignoring warm-up and back-off sets', () => {
    const [series] = computeE1rmSeries([
      set({ reps: 10, weight: 60 }), // e1RM 80
      set({ reps: 5, weight: 100 }), // e1RM 116.67 <- best
      set({ reps: 8, weight: 70 }) // e1RM 88.67
    ]);

    expect(series!.points).toHaveLength(1);
    expect(series!.points[0]!.e1rmKg).toBeCloseTo(116.667, 3);
    expect(series!.points[0]!.bestSetWeightKg).toBe(100);
    expect(series!.points[0]!.bestSetReps).toBe(5);
  });

  it('tracks baseline, current, peak and percentage change across sessions', () => {
    const series = computeE1rmSeries([
      set({ completedAt: WEEK_1, reps: 5, weight: 100 }), // 116.67 baseline
      set({ completedAt: WEEK_2, reps: 5, weight: 120 }), // 140.00 peak
      set({ completedAt: WEEK_3, reps: 5, weight: 110 }) // 128.33 current
    ])[0]!;

    expect(series.sessionCount).toBe(3);
    expect(series.baselineE1rmKg).toBeCloseTo(116.667, 3);
    expect(series.peakE1rmKg).toBeCloseTo(140, 3);
    expect(series.currentE1rmKg).toBeCloseTo(128.333, 3);
    expect(series.changePercent).toBeCloseTo(10, 5);
  });

  it('orders points chronologically regardless of input order', () => {
    const series = computeE1rmSeries([
      set({ completedAt: WEEK_3 }),
      set({ completedAt: WEEK_1 }),
      set({ completedAt: WEEK_2 })
    ])[0]!;

    const dates = series.points.map((point) => point.date);
    expect([...dates].sort()).toEqual(dates);
  });

  it('converts pounds to kilograms before estimating', () => {
    const series = computeE1rmSeries([set({ reps: 1, weight: 220.462, unit: 'lb' })])[0]!;
    // 220.462 lb ~= 100 kg -> 100 * (1 + 1/30)
    expect(series.points[0]!.e1rmKg).toBeCloseTo(103.333, 2);
  });

  it('counts rather than silently drops sets outside the e1RM rep range', () => {
    const series = computeE1rmSeries([
      set({ reps: 5, weight: 100 }),
      set({ reps: 20, weight: 40 }),
      set({ reps: 15, weight: 50 })
    ])[0]!;

    expect(series.excludedSetCount).toBe(2);
    expect(series.points).toHaveLength(1);
  });

  it('omits exercises whose every set was excluded', () => {
    expect(computeE1rmSeries([set({ reps: 20, weight: 40 })])).toEqual([]);
  });

  it('ignores sets that were never completed', () => {
    expect(computeE1rmSeries([set({ completedAt: null })])).toEqual([]);
  });

  it('separates exercises and derives each one movement pattern', () => {
    const series = computeE1rmSeries([
      set({ exerciseId: 'bench', muscleGroup: 'chest' }),
      set({ exerciseId: 'row', exerciseName: 'Barbell Row', muscleGroup: 'back' })
    ]);

    expect(series).toHaveLength(2);
    expect(series.find((s) => s.exerciseId === 'bench')!.pattern).toBe('push');
    expect(series.find((s) => s.exerciseId === 'row')!.pattern).toBe('pull');
  });
});

describe('selectAnchorLifts', () => {
  const oneSession = computeE1rmSeries([
    set({ exerciseId: 'curl', exerciseName: 'Curl', muscleGroup: 'biceps', category: 'isolation' })
  ]);

  const twoSessionIsolation = computeE1rmSeries([
    set({
      exerciseId: 'fly',
      exerciseName: 'Fly',
      category: 'isolation',
      completedAt: WEEK_1
    }),
    set({
      exerciseId: 'fly',
      exerciseName: 'Fly',
      category: 'isolation',
      completedAt: WEEK_2
    })
  ]);

  const twoSessionCompound = computeE1rmSeries([
    set({ exerciseId: 'squat', exerciseName: 'Squat', muscleGroup: 'legs', completedAt: WEEK_1 }),
    set({ exerciseId: 'squat', exerciseName: 'Squat', muscleGroup: 'legs', completedAt: WEEK_2 })
  ]);

  it('drops trajectories built from a single session', () => {
    expect(selectAnchorLifts(oneSession)).toEqual([]);
  });

  it('ranks compounds above isolation work', () => {
    const picked = selectAnchorLifts([...twoSessionIsolation, ...twoSessionCompound]);
    expect(picked.map((lift) => lift.exerciseId)).toEqual(['squat', 'fly']);
  });

  it('honours the limit', () => {
    const picked = selectAnchorLifts([...twoSessionIsolation, ...twoSessionCompound], { limit: 1 });
    expect(picked).toHaveLength(1);
    expect(picked[0]!.exerciseId).toBe('squat');
  });

  it('honours a custom minSessions', () => {
    expect(selectAnchorLifts(oneSession, { minSessions: 1 })).toHaveLength(1);
  });
});

describe('computeRelativeVolumeProgression', () => {
  it('indexes every muscle group to its own baseline week', () => {
    const [chest] = computeRelativeVolumeProgression([
      set({ completedAt: WEEK_1, reps: 10, weight: 50 }), // 500 kg volume
      set({ completedAt: WEEK_2, reps: 10, weight: 60 }) // 600 kg volume
    ]);

    expect(chest!.baselineWeekStart).toBe(expectedWeekKey(WEEK_1));
    expect(chest!.baselineVolumeKg).toBeCloseTo(500, 5);
    expect(chest!.points.map((p) => p.volumeIndex)).toEqual([100, 120]);
    expect(chest!.latestVolumeIndex).toBeCloseTo(120, 5);
  });

  it('makes groups with different absolute loads directly comparable', () => {
    const progression = computeRelativeVolumeProgression([
      // Legs: heavy absolute numbers, +10% week over week.
      set({ muscleGroup: 'legs', completedAt: WEEK_1, reps: 10, weight: 200 }),
      set({ muscleGroup: 'legs', completedAt: WEEK_2, reps: 10, weight: 220 }),
      // Biceps: light absolute numbers, also +10%.
      set({ muscleGroup: 'biceps', completedAt: WEEK_1, reps: 10, weight: 20 }),
      set({ muscleGroup: 'biceps', completedAt: WEEK_2, reps: 10, weight: 22 })
    ]);

    const indices = progression.map((group) => group.latestVolumeIndex);
    expect(indices).toEqual([expect.closeTo(110, 5), expect.closeTo(110, 5)]);
  });

  it('tracks a weekly strength index from the best e1RM', () => {
    const [chest] = computeRelativeVolumeProgression([
      set({ completedAt: WEEK_1, reps: 5, weight: 100 }),
      set({ completedAt: WEEK_2, reps: 5, weight: 110 })
    ]);

    expect(chest!.baselineE1rmKg).toBeCloseTo(116.667, 3);
    expect(chest!.points[1]!.strengthIndex).toBeCloseTo(110, 5);
  });

  it('leaves the strength index null when no set is e1RM-valid', () => {
    const [chest] = computeRelativeVolumeProgression([
      set({ completedAt: WEEK_1, reps: 20, weight: 40 })
    ]);

    expect(chest!.baselineE1rmKg).toBeNull();
    expect(chest!.points[0]!.strengthIndex).toBeNull();
    expect(chest!.latestStrengthIndex).toBeNull();
  });

  it('still accumulates volume from sets excluded by the e1RM rep cap', () => {
    const [chest] = computeRelativeVolumeProgression([
      set({ completedAt: WEEK_1, reps: 20, weight: 40 })
    ]);

    expect(chest!.baselineVolumeKg).toBeCloseTo(800, 5);
  });

  it('keeps only the most recent N weeks and rebases onto them', () => {
    const [chest] = computeRelativeVolumeProgression(
      [
        set({ completedAt: WEEK_1, reps: 10, weight: 50 }),
        set({ completedAt: WEEK_2, reps: 10, weight: 60 }),
        set({ completedAt: WEEK_3, reps: 10, weight: 90 })
      ],
      { weeks: 2 }
    );

    expect(chest!.points).toHaveLength(2);
    expect(chest!.baselineWeekStart).toBe(expectedWeekKey(WEEK_2));
    // Rebased onto week 2 (600 kg): week 3 is 900 kg = 150.
    expect(chest!.points.map((p) => p.volumeIndex)).toEqual([100, 150]);
  });

  it('ignores incomplete sets and sorts groups by name', () => {
    const progression = computeRelativeVolumeProgression([
      set({ muscleGroup: 'legs' }),
      set({ muscleGroup: 'back' }),
      set({ muscleGroup: 'chest', completedAt: null })
    ]);

    expect(progression.map((group) => group.muscleGroup)).toEqual(['back', 'legs']);
  });
});

describe('computePatternVolumeByWeek', () => {
  it('keeps patterns in separate buckets instead of summing them', () => {
    const [week] = computePatternVolumeByWeek([
      set({ muscleGroup: 'chest', reps: 10, weight: 50 }), // push 500
      set({ muscleGroup: 'back', reps: 10, weight: 60 }), // pull 600
      set({ muscleGroup: 'legs', reps: 10, weight: 100 }) // legs 1000
    ]);

    expect(week!.volumeKgByPattern).toEqual({
      push: expect.closeTo(500, 5),
      pull: expect.closeTo(600, 5),
      legs: expect.closeTo(1000, 5),
      core: 0,
      other: 0
    });
  });

  it('reports one ordered point per week with data', () => {
    const points = computePatternVolumeByWeek([
      set({ completedAt: WEEK_3 }),
      set({ completedAt: WEEK_1 }),
      set({ completedAt: WEEK_2 })
    ]);

    expect(points.map((p) => p.weekStart)).toEqual([
      expectedWeekKey(WEEK_1),
      expectedWeekKey(WEEK_2),
      expectedWeekKey(WEEK_3)
    ]);
  });

  it('windows to the most recent N weeks', () => {
    const points = computePatternVolumeByWeek(
      [set({ completedAt: WEEK_1 }), set({ completedAt: WEEK_2 }), set({ completedAt: WEEK_3 })],
      { weeks: 2 }
    );

    expect(points.map((p) => p.weekStart)).toEqual([
      expectedWeekKey(WEEK_2),
      expectedWeekKey(WEEK_3)
    ]);
  });

  it('returns nothing when no set was completed', () => {
    expect(computePatternVolumeByWeek([set({ completedAt: null })])).toEqual([]);
  });
});

describe('computePatternSummaries', () => {
  const SETS = [
    set({ muscleGroup: 'chest', completedAt: WEEK_1, reps: 10, weight: 50 }), // push 500
    set({ muscleGroup: 'chest', completedAt: WEEK_2, reps: 10, weight: 75 }), // push 750
    set({ muscleGroup: 'back', completedAt: WEEK_1, reps: 10, weight: 50 }) // pull 500
  ];

  it('totals volume and sets per pattern', () => {
    const summaries = computePatternSummaries(SETS);
    const push = summaries.find((s) => s.pattern === 'push')!;

    expect(push.volumeKg).toBeCloseTo(1250, 5);
    expect(push.setCount).toBe(2);
  });

  it('reports each pattern as a share of total volume', () => {
    const summaries = computePatternSummaries(SETS);
    const total = summaries.reduce((sum, s) => sum + s.sharePercent, 0);

    expect(total).toBeCloseTo(100, 5);
    expect(summaries.find((s) => s.pattern === 'pull')!.sharePercent).toBeCloseTo(28.571, 3);
  });

  it('measures change from the first to the latest week with data', () => {
    // Push went 500 -> 750 across its two weeks.
    expect(computePatternSummaries(SETS).find((s) => s.pattern === 'push')!.changePercent).toBeCloseTo(
      50,
      5
    );
  });

  it('leaves change null when a pattern has only one week of data', () => {
    expect(computePatternSummaries(SETS).find((s) => s.pattern === 'pull')!.changePercent).toBeNull();
  });

  it('always reports every pattern, zeroed when untrained', () => {
    const summaries = computePatternSummaries(SETS);

    expect(summaries.map((s) => s.pattern)).toEqual(['push', 'pull', 'legs', 'core', 'other']);
    const legs = summaries.find((s) => s.pattern === 'legs')!;
    expect(legs).toMatchObject({ volumeKg: 0, setCount: 0, sharePercent: 0, changePercent: null });
  });

  it('handles an empty history without dividing by zero', () => {
    const summaries = computePatternSummaries([]);
    expect(summaries.every((s) => s.sharePercent === 0)).toBe(true);
  });
});
