import { prefillForSetNumber, summarizeLastPerformance, type HistoricalSetRecord } from '../history';

const SETS: HistoricalSetRecord[] = [
  // Older session
  { setNumber: 1, reps: 10, weight: 60, unit: 'kg', rpe: 7, completedAt: '2026-07-14T10:00:00Z' },
  { setNumber: 2, reps: 8, weight: 65, unit: 'kg', rpe: 8, completedAt: '2026-07-14T10:05:00Z' },
  // Most recent session
  { setNumber: 1, reps: 10, weight: 70, unit: 'kg', rpe: 7, completedAt: '2026-07-21T10:00:00Z' },
  { setNumber: 2, reps: 8, weight: 75, unit: 'kg', rpe: 9, completedAt: '2026-07-21T10:06:00Z' },
  { setNumber: 3, reps: 6, weight: 75, unit: 'kg', rpe: 10, completedAt: '2026-07-21T10:12:00Z' }
];

describe('summarizeLastPerformance', () => {
  it('returns null with no completed history', () => {
    expect(summarizeLastPerformance([])).toBeNull();
    expect(
      summarizeLastPerformance([{ reps: 5, weight: 50, unit: 'kg', completedAt: null }])
    ).toBeNull();
  });

  it('summarizes only the most recent session', () => {
    const result = summarizeLastPerformance(SETS)!;
    expect(result.performedOn).toBe('2026-07-21');
    expect(result.sets).toHaveLength(3);
    expect(result.sets.map((s) => s.setNumber)).toEqual([1, 2, 3]);
  });

  it('picks the heaviest set as the top set, breaking ties on reps', () => {
    const result = summarizeLastPerformance(SETS)!;
    expect(result.topSet.weight).toBe(75);
    expect(result.topSet.reps).toBe(8);
  });

  it('computes session volume in kg across mixed units', () => {
    const result = summarizeLastPerformance([
      { setNumber: 1, reps: 10, weight: 100, unit: 'lb', completedAt: '2026-07-21T10:00:00Z' }
    ])!;
    // 100 lb ~= 45.36 kg, x10 reps
    expect(Math.round(result.volumeKg)).toBe(454);
  });

  it('falls back to positional set numbers when absent', () => {
    const result = summarizeLastPerformance([
      { reps: 5, weight: 40, unit: 'kg', completedAt: '2026-07-21T10:00:00Z' },
      { reps: 5, weight: 45, unit: 'kg', completedAt: '2026-07-21T10:03:00Z' }
    ])!;
    expect(result.sets.map((s) => s.setNumber)).toEqual([1, 2]);
  });
});

describe('prefillForSetNumber', () => {
  it('returns null without history', () => {
    expect(prefillForSetNumber(null, 1)).toBeNull();
  });

  it('matches the same set number from last time', () => {
    const last = summarizeLastPerformance(SETS);
    expect(prefillForSetNumber(last, 1)).toEqual({ reps: 10, weight: 70, unit: 'kg' });
    expect(prefillForSetNumber(last, 3)).toEqual({ reps: 6, weight: 75, unit: 'kg' });
  });

  it('falls back to the top set for sets beyond last time', () => {
    const last = summarizeLastPerformance(SETS);
    expect(prefillForSetNumber(last, 9)).toEqual({ reps: 8, weight: 75, unit: 'kg' });
  });
});
