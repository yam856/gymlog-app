import {
  DEFAULT_REP_RANGE,
  RPE_CEILING,
  WEIGHT_INCREMENT,
  describeProgressionDelta,
  suggestProgression
} from '../overload';
import { summarizeLastPerformance, type HistoricalSetRecord } from '../history';

const DAY = '2026-07-21T10:00:00Z';

/** Build a `LastPerformance` through the real summarizer, as the app does. */
function lastPerformance(sets: Array<Partial<HistoricalSetRecord>>) {
  return summarizeLastPerformance(
    sets.map((set, index) => ({
      setNumber: index + 1,
      reps: 10,
      weight: 100,
      unit: 'kg' as const,
      completedAt: DAY,
      ...set
    }))
  );
}

describe('suggestProgression', () => {
  it('returns null without history to progress from', () => {
    expect(suggestProgression(null)).toBeNull();
    expect(suggestProgression(lastPerformance([{ completedAt: null }]))).toBeNull();
  });

  describe('when every working set reached the top of the rep range', () => {
    const maxedOut = lastPerformance([
      { reps: DEFAULT_REP_RANGE.max },
      { reps: DEFAULT_REP_RANGE.max }
    ]);

    it('adds the standard increment and rebuilds from the bottom of the range', () => {
      const suggestion = suggestProgression(maxedOut)!;

      expect(suggestion.action).toBe('increase_weight');
      expect(suggestion.weight).toBe(100 + WEIGHT_INCREMENT.kg);
      expect(suggestion.reps).toBe(DEFAULT_REP_RANGE.min);
      expect(suggestion.weightDelta).toBe(WEIGHT_INCREMENT.kg);
    });

    it('treats exceeding the range as having met it', () => {
      const suggestion = suggestProgression(lastPerformance([{ reps: 20 }]))!;
      expect(suggestion.action).toBe('increase_weight');
    });

    it('honours a caller-supplied increment', () => {
      const suggestion = suggestProgression(maxedOut, { increment: 5 })!;
      expect(suggestion.weight).toBe(105);
      expect(suggestion.weightDelta).toBe(5);
    });

    it('uses the pound increment for pound-logged sets', () => {
      const suggestion = suggestProgression(
        lastPerformance([{ reps: DEFAULT_REP_RANGE.max, weight: 200, unit: 'lb' }])
      )!;

      expect(suggestion.unit).toBe('lb');
      expect(suggestion.weight).toBe(200 + WEIGHT_INCREMENT.lb);
    });

    it('holds instead of adding load when the effort was maximal', () => {
      const suggestion = suggestProgression(
        lastPerformance([{ reps: DEFAULT_REP_RANGE.max, rpe: RPE_CEILING }])
      )!;

      expect(suggestion.action).toBe('hold');
      expect(suggestion.weight).toBe(100);
      expect(suggestion.weightDelta).toBe(0);
      expect(suggestion.reason).toContain('RPE');
    });

    it('still adds load when the recorded effort left reps in reserve', () => {
      const suggestion = suggestProgression(
        lastPerformance([{ reps: DEFAULT_REP_RANGE.max, rpe: 8 }])
      )!;

      expect(suggestion.action).toBe('increase_weight');
    });

    it('judges effort by the hardest working set', () => {
      const suggestion = suggestProgression(
        lastPerformance([
          { reps: DEFAULT_REP_RANGE.max, rpe: 7 },
          { reps: DEFAULT_REP_RANGE.max, rpe: 10 }
        ])
      )!;

      expect(suggestion.action).toBe('hold');
    });
  });

  describe('when reps are inside the range but not at the top', () => {
    it('adds a rep at the same load', () => {
      const suggestion = suggestProgression(lastPerformance([{ reps: 9 }, { reps: 9 }]))!;

      expect(suggestion.action).toBe('increase_reps');
      expect(suggestion.weight).toBe(100);
      expect(suggestion.reps).toBe(10);
      expect(suggestion.repsDelta).toBe(1);
    });

    it('progresses the weakest working set, not the best one', () => {
      // 12 reps on set 1 but only 8 on set 2 — the range is not yet cleared.
      const suggestion = suggestProgression(lastPerformance([{ reps: 12 }, { reps: 8 }]))!;

      expect(suggestion.action).toBe('increase_reps');
      expect(suggestion.reps).toBe(9);
    });

    it('never proposes reps beyond the top of the range', () => {
      const suggestion = suggestProgression(lastPerformance([{ reps: 11 }]), {
        repRange: { min: 8, max: 11 }
      })!;

      expect(suggestion.action).toBe('increase_weight');
    });
  });

  describe('when reps fell short of the range', () => {
    it('holds the load until the bottom of the range is cleared', () => {
      const suggestion = suggestProgression(lastPerformance([{ reps: 5 }]))!;

      expect(suggestion.action).toBe('hold');
      expect(suggestion.weight).toBe(100);
      expect(suggestion.reps).toBe(DEFAULT_REP_RANGE.min);
      expect(suggestion.weightDelta).toBe(0);
      expect(suggestion.reason).toContain('5 reps');
    });
  });

  describe('working-weight selection', () => {
    it('ignores lighter back-off sets when judging progress', () => {
      // Top set is 100kg x 12 (target met); the 60kg x 5 back-off is not a
      // working set and must not drag the decision down to "hold".
      const suggestion = suggestProgression(
        lastPerformance([{ reps: DEFAULT_REP_RANGE.max, weight: 100 }, { reps: 5, weight: 60 }])
      )!;

      expect(suggestion.action).toBe('increase_weight');
      expect(suggestion.weight).toBe(102.5);
    });

    it('compares loads by real weight, not by raw number, across units', () => {
      // A naive numeric comparison would rank the 130 lb back-off (59 kg) above
      // the 100 kg top set and progress the wrong weight in the wrong unit.
      const suggestion = suggestProgression(
        lastPerformance([
          { reps: DEFAULT_REP_RANGE.max, weight: 100, unit: 'kg' },
          { reps: 5, weight: 130, unit: 'lb' }
        ])
      )!;

      expect(suggestion.unit).toBe('kg');
      expect(suggestion.action).toBe('increase_weight');
      expect(suggestion.weight).toBe(102.5);
    });

    it('counts a set logged in another unit at the same real load as a working set', () => {
      // 220.462 lb is 100 kg to within the working-weight tolerance, so the
      // 9-rep set counts and the rep target is not yet cleared.
      const suggestion = suggestProgression(
        lastPerformance([
          { reps: 9, weight: 220.462, unit: 'lb' },
          { reps: DEFAULT_REP_RANGE.max, weight: 100, unit: 'kg' }
        ])
      )!;

      expect(suggestion.action).toBe('increase_reps');
      expect(suggestion.reps).toBe(10);
    });
  });

  it('keeps derived loads free of floating-point dust', () => {
    const suggestion = suggestProgression(
      lastPerformance([{ reps: DEFAULT_REP_RANGE.max, weight: 47.5 }])
    )!;

    expect(suggestion.weight).toBe(50);
  });

  it('respects a narrowed rep range', () => {
    const suggestion = suggestProgression(lastPerformance([{ reps: 5 }]), {
      repRange: { min: 3, max: 5 }
    })!;

    expect(suggestion.action).toBe('increase_weight');
    expect(suggestion.reps).toBe(3);
  });
});

describe('describeProgressionDelta', () => {
  it('labels a load increase', () => {
    const suggestion = suggestProgression(lastPerformance([{ reps: 12 }]))!;
    expect(describeProgressionDelta(suggestion)).toBe('+2.5 kg');
  });

  it('labels a rep increase, singular', () => {
    const suggestion = suggestProgression(lastPerformance([{ reps: 9 }]))!;
    expect(describeProgressionDelta(suggestion)).toBe('+1 rep');
  });

  it('labels a hold', () => {
    const suggestion = suggestProgression(lastPerformance([{ reps: 5 }]))!;
    expect(describeProgressionDelta(suggestion)).toBe('Repeat');
  });
});
