/**
 * Feature 5 — Progressive overload logic.
 *
 * Implements *double progression*: reps climb within a target range at a
 * fixed load, and only once every working set reaches the top of that range
 * does the load go up (and the reps reset to the bottom of the range). That
 * ordering matters — adding weight while reps are still short of target is
 * how people stall, because each session gets harder without the previous
 * one having been completed.
 *
 * Recorded effort acts as a brake: a set taken to RPE 10 had nothing left in
 * reserve, so we repeat it rather than add load even if the rep target was
 * technically met.
 *
 * Pure and DB-agnostic — operates on the `LastPerformance` summary that
 * Feature 2 already builds.
 */
import type { WeightUnit } from '@/types';
import type { LastPerformance } from './history';
import { convertWeight } from './utils';

export interface RepRange {
  min: number;
  max: number;
}

/** Hypertrophy-typical default; callers can narrow it per exercise. */
export const DEFAULT_REP_RANGE: RepRange = { min: 8, max: 12 };

/** Smallest jump most gyms can actually make (a pair of 1.25kg / 2.5lb plates). */
export const WEIGHT_INCREMENT: Record<WeightUnit, number> = { kg: 2.5, lb: 5 };

/**
 * At or above this RPE the set had no meaningful reps in reserve. Adding load
 * on top of a maximal effort is how a progression stalls, so we hold instead.
 */
export const RPE_CEILING = 9.5;

/** Sets within this many kg of the top set count as the same working weight. */
const WORKING_WEIGHT_TOLERANCE_KG = 0.01;

export type OverloadAction = 'increase_weight' | 'increase_reps' | 'hold';

export interface OverloadSuggestion {
  action: OverloadAction;
  /** Target load for the next session, in `unit`. */
  weight: number;
  /** Target reps for the next session. */
  reps: number;
  unit: WeightUnit;
  /** Change vs the last working set, for "+2.5 kg"-style captions. */
  weightDelta: number;
  repsDelta: number;
  /** Why this suggestion was made — shown to the user. */
  reason: string;
}

/** Keep derived loads free of binary-float dust (e.g. 47.500000000000004). */
function roundWeight(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Suggest the next session's target for one exercise.
 *
 * Returns null when there is no history to progress from — the caller should
 * fall back to plain history pre-fill in that case.
 */
export function suggestProgression(
  lastPerformance: LastPerformance | null,
  options: { repRange?: RepRange; increment?: number } = {}
): OverloadSuggestion | null {
  if (!lastPerformance || lastPerformance.sets.length === 0) return null;

  const repRange = options.repRange ?? DEFAULT_REP_RANGE;
  const { weight, unit } = lastPerformance.topSet;
  const increment = options.increment ?? WEIGHT_INCREMENT[unit];

  // Compare in kg so a session logged in mixed units still groups correctly.
  const workingKg = convertWeight(weight, unit, 'kg');
  const workingSets = lastPerformance.sets.filter(
    (set) =>
      Math.abs(convertWeight(set.weight, set.unit, 'kg') - workingKg) < WORKING_WEIGHT_TOLERANCE_KG
  );

  const repCounts = workingSets.map((set) => set.reps);
  const minReps = Math.min(...repCounts);

  const recordedRpe = workingSets
    .map((set) => set.rpe)
    .filter((rpe): rpe is number => rpe !== null && rpe !== undefined);
  const hardestRpe = recordedRpe.length > 0 ? Math.max(...recordedRpe) : null;

  const setLabel = `${workingSets.length} ${workingSets.length === 1 ? 'set' : 'sets'}`;
  const hitTopOfRange = minReps >= repRange.max;

  if (hitTopOfRange && hardestRpe !== null && hardestRpe >= RPE_CEILING) {
    return {
      action: 'hold',
      weight,
      reps: minReps,
      unit,
      weightDelta: 0,
      repsDelta: 0,
      reason: `You hit ${repRange.max}+ reps but at RPE ${hardestRpe} — repeat ${weight} ${unit} before adding load.`
    };
  }

  if (hitTopOfRange) {
    const nextWeight = roundWeight(weight + increment);
    return {
      action: 'increase_weight',
      weight: nextWeight,
      reps: repRange.min,
      unit,
      weightDelta: roundWeight(increment),
      repsDelta: repRange.min - minReps,
      reason: `All ${setLabel} reached ${repRange.max} reps — add ${roundWeight(increment)} ${unit} and rebuild from ${repRange.min}.`
    };
  }

  if (minReps >= repRange.min) {
    const nextReps = Math.min(minReps + 1, repRange.max);
    return {
      action: 'increase_reps',
      weight,
      reps: nextReps,
      unit,
      weightDelta: 0,
      repsDelta: nextReps - minReps,
      reason: `Stay at ${weight} ${unit} and aim for ${nextReps} reps — one more before the load goes up.`
    };
  }

  return {
    action: 'hold',
    weight,
    reps: repRange.min,
    unit,
    weightDelta: 0,
    repsDelta: repRange.min - minReps,
    reason: `Last time you managed ${minReps} reps — repeat ${weight} ${unit} until you clear ${repRange.min}.`
  };
}

/** Short badge text for the suggestion, e.g. "+2.5 kg" or "+1 rep". */
export function describeProgressionDelta(suggestion: OverloadSuggestion): string {
  switch (suggestion.action) {
    case 'increase_weight':
      return `+${suggestion.weightDelta} ${suggestion.unit}`;
    case 'increase_reps':
      return `+${suggestion.repsDelta} ${suggestion.repsDelta === 1 ? 'rep' : 'reps'}`;
    case 'hold':
      return 'Repeat';
  }
}
