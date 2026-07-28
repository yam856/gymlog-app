/**
 * Feature 5 — Plate calculator.
 *
 * Answers "what do I hang on each end?" for a target barbell weight. The bar
 * is loaded symmetrically, so the real problem is making `(target - bar) / 2`
 * out of the available plates — which is why every result here is *per side*.
 *
 * Arithmetic runs in integer hundredths rather than floats: 2.5 and 1.25 are
 * not exactly representable in binary, so a naive `remaining -= plate` loop
 * drifts and can leave a phantom 0.0000001 remainder that reads as "can't
 * make this weight exactly".
 */
import type { WeightUnit } from '@/types';

/** Standard Olympic bar. */
export const DEFAULT_BAR_WEIGHT: Record<WeightUnit, number> = { kg: 20, lb: 45 };

/** Plate denominations a typical commercial gym stocks, heaviest first. */
export const DEFAULT_PLATES: Record<WeightUnit, number[]> = {
  kg: [25, 20, 15, 10, 5, 2.5, 1.25],
  lb: [45, 35, 25, 10, 5, 2.5]
};

export interface PlateCount {
  /** Denomination, in the solution's unit. */
  plate: number;
  /** How many of this plate go on **one** side. */
  count: number;
}

export interface PlateSolution {
  unit: WeightUnit;
  barWeight: number;
  /** Requested total weight. */
  targetWeight: number;
  /** Plates for one side, heaviest first. */
  perSide: PlateCount[];
  /** Total the bar actually weighs once loaded with `perSide` on both ends. */
  achievableWeight: number;
  /** `targetWeight - achievableWeight`; positive when plates fall short. */
  remainder: number;
  /** True when the plates make the target exactly. */
  isExact: boolean;
  /** True when the target is lighter than the empty bar. */
  isBelowBar: boolean;
}

/** Work in hundredths to keep 1.25/2.5 exact. */
const SCALE = 100;

function toCents(value: number): number {
  return Math.round(value * SCALE);
}

/**
 * Greedy plate breakdown. Greedy is optimal for these denominations — each is
 * a whole multiple of the next smaller one within its unit system — so there
 * is no need for a full change-making search.
 *
 * Assumes an unlimited supply of each denomination unless `plates` is given.
 */
export function calculatePlates(
  targetWeight: number,
  options: { unit?: WeightUnit; barWeight?: number; plates?: number[] } = {}
): PlateSolution {
  const unit = options.unit ?? 'kg';
  const barWeight = options.barWeight ?? DEFAULT_BAR_WEIGHT[unit];
  const plates = (options.plates ?? DEFAULT_PLATES[unit]).slice().sort((a, b) => b - a);

  const safeTarget = Number.isFinite(targetWeight) ? targetWeight : 0;

  if (safeTarget < barWeight) {
    return {
      unit,
      barWeight,
      targetWeight: safeTarget,
      perSide: [],
      achievableWeight: barWeight,
      remainder: Math.round((safeTarget - barWeight) * SCALE) / SCALE,
      isExact: false,
      isBelowBar: true
    };
  }

  // Halve in cents so an odd total (e.g. 21kg on a 20kg bar) doesn't round away.
  let remainingCents = Math.round((toCents(safeTarget) - toCents(barWeight)) / 2);

  const perSide: PlateCount[] = [];

  for (const plate of plates) {
    const plateCents = toCents(plate);
    if (plateCents <= 0) continue;

    const count = Math.floor(remainingCents / plateCents);
    if (count > 0) {
      perSide.push({ plate, count });
      remainingCents -= count * plateCents;
    }
  }

  const loadedPerSideCents = perSide.reduce(
    (sum, entry) => sum + toCents(entry.plate) * entry.count,
    0
  );
  const achievableCents = toCents(barWeight) + loadedPerSideCents * 2;

  return {
    unit,
    barWeight,
    targetWeight: safeTarget,
    perSide,
    achievableWeight: achievableCents / SCALE,
    remainder: Math.round((toCents(safeTarget) - achievableCents)) / SCALE,
    isExact: achievableCents === toCents(safeTarget),
    isBelowBar: false
  };
}

/** Flatten a solution into one plate per entry, heaviest first — for rendering. */
export function expandPlates(solution: PlateSolution): number[] {
  return solution.perSide.flatMap((entry) => Array.from({ length: entry.count }, () => entry.plate));
}

/** Compact summary, e.g. "2 × 20 + 1 × 2.5 per side". */
export function formatPlateSummary(solution: PlateSolution): string {
  if (solution.isBelowBar) return `Below the ${solution.barWeight} ${solution.unit} bar`;
  if (solution.perSide.length === 0) return 'Empty bar';

  return `${solution.perSide
    .map((entry) => `${entry.count} × ${entry.plate}`)
    .join(' + ')} per side`;
}
