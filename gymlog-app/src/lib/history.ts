/**
 * Feature 2 — Weight & Rep Memory.
 *
 * Pure helpers that condense a user's raw set history for one exercise into
 * the "what did I do last time" summary used to pre-fill the logging inputs.
 * DB-agnostic so it can run on the server (route handlers) and be unit tested.
 */
import type { WeightUnit } from '@/types';
import { convertWeight } from './utils';

export interface HistoricalSetRecord {
  setNumber?: number;
  reps: number;
  weight: number;
  unit: WeightUnit;
  rpe?: number | null;
  completedAt: Date | string | null;
}

export interface PerformedSet {
  setNumber: number;
  reps: number;
  weight: number;
  unit: WeightUnit;
  rpe: number | null;
}

export interface LastPerformance {
  /** Calendar day (YYYY-MM-DD) of the most recent execution. */
  performedOn: string;
  /** Every completed set from that session, ordered by set number. */
  sets: PerformedSet[];
  /** Heaviest set of that session — the working set we treat as the anchor. */
  topSet: PerformedSet;
  /** Total volume (kg) of that session for this exercise. */
  volumeKg: number;
}

/**
 * Condense completed sets for a single exercise into the most recent
 * session's performance. `sets` may be in any order and may span many
 * sessions; only the latest calendar day is summarized.
 */
export function summarizeLastPerformance(sets: HistoricalSetRecord[]): LastPerformance | null {
  const completed = sets.filter((set) => set.completedAt !== null && set.completedAt !== undefined);
  if (completed.length === 0) return null;

  const byDay = new Map<string, HistoricalSetRecord[]>();
  for (const set of completed) {
    const dayKey = new Date(set.completedAt as Date | string).toISOString().slice(0, 10);
    const bucket = byDay.get(dayKey);
    if (bucket) {
      bucket.push(set);
    } else {
      byDay.set(dayKey, [set]);
    }
  }

  const performedOn = Array.from(byDay.keys()).sort().pop()!;
  const raw = byDay.get(performedOn)!;

  const performedSets: PerformedSet[] = raw
    .map((set, index) => ({
      setNumber: set.setNumber ?? index + 1,
      reps: set.reps,
      weight: set.weight,
      unit: set.unit,
      rpe: set.rpe ?? null
    }))
    .sort((a, b) => a.setNumber - b.setNumber);

  let topSet: PerformedSet = performedSets[0]!;
  for (const set of performedSets) {
    const candidateKg = convertWeight(set.weight, set.unit, 'kg');
    const bestKg = convertWeight(topSet.weight, topSet.unit, 'kg');
    if (candidateKg > bestKg || (candidateKg === bestKg && set.reps > topSet.reps)) {
      topSet = set;
    }
  }

  const volumeKg = performedSets.reduce(
    (total, set) => total + convertWeight(set.weight, set.unit, 'kg') * set.reps,
    0
  );

  return { performedOn, sets: performedSets, topSet, volumeKg };
}

/**
 * Pick the values to seed set #`setNumber` with: the matching set from the
 * last session when it exists, otherwise that session's top set (so extra
 * sets beyond last time still get a sensible starting point).
 */
export function prefillForSetNumber(
  lastPerformance: LastPerformance | null,
  setNumber: number
): { reps: number; weight: number; unit: WeightUnit } | null {
  if (!lastPerformance) return null;

  const match = lastPerformance.sets.find((set) => set.setNumber === setNumber);
  const source = match ?? lastPerformance.topSet;

  return { reps: source.reps, weight: source.weight, unit: source.unit };
}
