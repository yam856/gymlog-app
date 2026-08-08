import { isPersonalRecord, computePersonalBest, HistoricalSet, CandidateSet } from '../pr';

describe('PR Calculation library', () => {
  describe('isPersonalRecord', () => {
    it('should return true if there is no prior history', () => {
      const candidate: CandidateSet = { weight: 100, unit: 'kg', reps: 5 };
      expect(isPersonalRecord(candidate, [])).toBe(true);
    });

    it('should identify a candidate set with heavier weight as a new PR', () => {
      const history: HistoricalSet[] = [{ weight: 100, unit: 'kg', reps: 5 }];
      const candidate: CandidateSet = { weight: 105, unit: 'kg', reps: 5 };
      expect(isPersonalRecord(candidate, history)).toBe(true);
    });

    it('should identify higher reps at the same weight as a new PR', () => {
      const history: HistoricalSet[] = [{ weight: 100, unit: 'kg', reps: 5 }];
      const candidate: CandidateSet = { weight: 100, unit: 'kg', reps: 6 };
      expect(isPersonalRecord(candidate, history)).toBe(true);
    });

    it('should return false if candidate does not beat history', () => {
      const history: HistoricalSet[] = [{ weight: 100, unit: 'kg', reps: 5 }];
      const candidate: CandidateSet = { weight: 95, unit: 'kg', reps: 5 };
      expect(isPersonalRecord(candidate, history)).toBe(false);
    });

    it('should return false for non-positive candidate weight', () => {
      const candidate: CandidateSet = { weight: 0, unit: 'kg', reps: 5 };
      expect(isPersonalRecord(candidate, [])).toBe(false);
    });
  });

  describe('computePersonalBest', () => {
    it('should return null when history is empty', () => {
      expect(computePersonalBest([], 'kg')).toBeNull();
    });

    it('should return the maximum weight and corresponding reps', () => {
      const history: HistoricalSet[] = [
        { weight: 80, unit: 'kg', reps: 10 },
        { weight: 100, unit: 'kg', reps: 5 },
        { weight: 90, unit: 'kg', reps: 8 },
      ];
      const pb = computePersonalBest(history, 'kg');
      expect(pb).toEqual({ maxWeight: 100, maxReps: 5 });
    });
  });
});