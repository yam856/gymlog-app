/**
 * Phase 3.4 — Personal Record (PR) detection.
 *
 * A PR is flagged when a newly logged set's weight (normalized to kg)
 * exceeds every prior completed set's weight for the same exercise, OR
 * (given equal weight) has a higher rep count. This is a pure function so
 * it is trivially unit-testable and reusable both server-side (on set
 * creation) and client-side (optimistic UI).
 */
import { convertWeight } from './utils';

export interface HistoricalSet {
  weight: number;
  unit: 'kg' | 'lb';
  reps: number;
}

export interface CandidateSet extends HistoricalSet {
  id?: string;
}

/**
 * Determine whether `candidate` is a new personal record relative to the
 * exercise's prior history. `history` should contain only previously
 * completed sets for the SAME exercise (excluding the candidate itself).
 */
export function isPersonalRecord(candidate: CandidateSet, history: HistoricalSet[]): boolean {
  if (candidate.weight <= 0) return false;

  const candidateWeightKg = convertWeight(candidate.weight, candidate.unit, 'kg');

  if (history.length === 0) {
    return true;
  }

  let maxWeightKg = 0;
  let maxRepsAtMaxWeight = 0;

  for (const set of history) {
    const weightKg = convertWeight(set.weight, set.unit, 'kg');
    if (weightKg > maxWeightKg) {
      maxWeightKg = weightKg;
      maxRepsAtMaxWeight = set.reps;
    } else if (weightKg === maxWeightKg && set.reps > maxRepsAtMaxWeight) {
      maxRepsAtMaxWeight = set.reps;
    }
  }

  if (candidateWeightKg > maxWeightKg) return true;
  if (candidateWeightKg === maxWeightKg && candidate.reps > maxRepsAtMaxWeight) return true;

  return false;
}

/** Compute the current best (max weight, and reps at that weight) from a set history, in the given target unit. */
export function computePersonalBest(
  history: HistoricalSet[],
  targetUnit: 'kg' | 'lb'
): { maxWeight: number; maxReps: number } | null {
  if (history.length === 0) return null;

  let bestWeightKg = 0;
  let bestReps = 0;

  for (const set of history) {
    const weightKg = convertWeight(set.weight, set.unit, 'kg');
    if (weightKg > bestWeightKg) {
      bestWeightKg = weightKg;
      bestReps = set.reps;
    }
  }

  return {
    maxWeight: convertWeight(bestWeightKg, 'kg', targetUnit),
    maxReps: bestReps
  };
}
