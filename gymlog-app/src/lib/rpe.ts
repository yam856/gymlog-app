/**
 * Feature 5 — RPE / RIR tracking.
 *
 * Two scales for the same quantity: RPE (Rate of Perceived Exertion, 1-10)
 * counts *up* toward failure, RIR (Reps In Reserve) counts *down* from it,
 * and they are related by `RPE = 10 - RIR`. Lifters are firmly split on which
 * they think in, so the UI accepts either and this module converts.
 *
 * Only RPE is persisted (the `Set.rpe` column already exists), so switching
 * scales is purely a display concern and needs no migration.
 */

export type EffortScale = 'rpe' | 'rir';

/**
 * Selectable RPE values. Half-steps exist above 6 because that is where they
 * carry information — the difference between "2 left" and "1 left" is
 * meaningful, whereas nobody reliably distinguishes RPE 3 from RPE 4.
 */
export const RPE_OPTIONS = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10] as const;

/** Selectable RIR values, mirroring RPE_OPTIONS' useful span. */
export const RIR_OPTIONS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4] as const;

/** Scale bounds enforced by `validateSetInput`. */
export const RPE_MIN = 1;
export const RPE_MAX = 10;

/** RIR -> RPE. A set with 2 reps in reserve is RPE 8. */
export function rpeFromRir(rir: number): number {
  return clampRpe(RPE_MAX - rir);
}

/** RPE -> RIR. RPE 8 leaves 2 reps in reserve. */
export function rirFromRpe(rpe: number): number {
  return Math.max(0, RPE_MAX - rpe);
}

/** Constrain a value to the persisted RPE range, preserving half-steps. */
export function clampRpe(value: number): number {
  return Math.min(RPE_MAX, Math.max(RPE_MIN, value));
}

/** Convert a value on `scale` into the RPE we store. */
export function toStoredRpe(value: number, scale: EffortScale): number {
  return scale === 'rir' ? rpeFromRir(value) : clampRpe(value);
}

/** Convert a stored RPE into the value to show on `scale`. */
export function fromStoredRpe(rpe: number, scale: EffortScale): number {
  return scale === 'rir' ? rirFromRpe(rpe) : rpe;
}

/** Plain-language meaning of a stored RPE, used as helper text under the picker. */
export function describeEffort(rpe: number): string {
  const rir = rirFromRpe(rpe);

  if (rir <= 0) return 'Maximal — could not have done another rep';
  if (rir <= 0.5) return 'Maybe half a rep left';
  if (rir <= 1) return '1 rep left in reserve';
  if (rir <= 2) return `${rir} reps left in reserve`;
  if (rir <= 3) return `${rir} reps left — comfortable`;
  return `${rir}+ reps left — easy`;
}

/** Axis label for whichever scale is active. */
export function scaleLabel(scale: EffortScale): string {
  return scale === 'rir' ? 'RIR' : 'RPE';
}

/** Formats a stored RPE for read-only display, e.g. "RPE 8" / "2 RIR". */
export function formatEffort(rpe: number, scale: EffortScale = 'rpe'): string {
  return scale === 'rir' ? `${rirFromRpe(rpe)} RIR` : `RPE ${rpe}`;
}
