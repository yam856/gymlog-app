/**
 * PlateCalculator — Feature 5.
 *
 * Visual "what do I load?" helper. Renders one end of the bar with the plates
 * drawn to scale (heaviest nearest the collar, which is how they actually go
 * on), plus the numeric breakdown. Everything shown is *per side*.
 *
 * Reports honestly when the target isn't reachable with standard plates rather
 * than silently rounding — a 47kg target on a 20kg bar needs 13.5 a side, and
 * the user needs to know they'll be lifting 46.25.
 */
'use client';

import { useMemo } from 'react';
import {
  DEFAULT_BAR_WEIGHT,
  calculatePlates,
  expandPlates,
  type PlateSolution
} from '@/lib/plates';
import type { WeightUnit } from '@/types';

export interface PlateCalculatorProps {
  targetWeight: number;
  unit: WeightUnit;
  barWeight?: number;
  /** Restrict to the denominations actually available. */
  plates?: number[];
}

/** Plate colors follow IWF competition coding, which most gyms echo. */
const PLATE_COLORS: Record<string, string> = {
  '25': '#dc2626',
  '20': '#1d4ed8',
  '15': '#ca8a04',
  '10': '#15803d',
  '5': '#f3f4f6',
  '2.5': '#111827',
  '1.25': '#6b7280',
  '45': '#1d4ed8',
  '35': '#ca8a04'
};

function plateColor(plate: number, unit: WeightUnit): string {
  // kg and lb share some numbers (e.g. 25) with different conventions.
  const key = String(plate);
  if (unit === 'lb' && key === '25') return '#15803d';
  return PLATE_COLORS[key] ?? '#4b5563';
}

/** Taller bar = heavier plate, clamped so 1.25s stay visible. */
function plateHeight(plate: number, heaviest: number): number {
  const ratio = heaviest > 0 ? plate / heaviest : 1;
  return 34 + Math.round(Math.min(1, Math.max(0.2, ratio)) * 56);
}

function needsBorder(color: string): boolean {
  return color === '#f3f4f6';
}

function formatWeight(value: number): string {
  return String(Math.round(value * 100) / 100);
}

function PlateStack({ solution }: { solution: PlateSolution }) {
  const plates = expandPlates(solution);
  const heaviest = plates.length > 0 ? Math.max(...plates) : 1;

  return (
    <div className="flex items-center justify-center gap-2 rounded-lg bg-gray-50 py-4">
      {/* Sleeve — plates load outward from here. */}
      <div className="h-2 w-8 rounded-l-sm bg-gray-400" aria-hidden="true" />

      <div className="flex items-center gap-[3px]">
        {plates.map((plate, index) => {
          const color = plateColor(plate, solution.unit);
          return (
            <div
              key={`${plate}-${index}`}
              title={`${plate} ${solution.unit}`}
              style={{ backgroundColor: color, height: `${plateHeight(plate, heaviest)}px` }}
              className={`flex w-6 items-center justify-center rounded-[3px] ${
                needsBorder(color) ? 'border border-gray-300' : ''
              }`}
            >
              <span
                className={`rotate-90 text-[9px] font-bold tabular-nums ${
                  needsBorder(color) ? 'text-gray-700' : 'text-white/95'
                }`}
              >
                {plate}
              </span>
            </div>
          );
        })}
      </div>

      {/* Collar cap. */}
      <div className="h-4 w-1.5 rounded-sm bg-gray-500" aria-hidden="true" />
    </div>
  );
}

export function PlateCalculator({ targetWeight, unit, barWeight, plates }: PlateCalculatorProps) {
  const solution = useMemo(
    () => calculatePlates(targetWeight, { unit, barWeight, plates }),
    [targetWeight, unit, barWeight, plates]
  );

  const effectiveBar = barWeight ?? DEFAULT_BAR_WEIGHT[unit];

  if (solution.isBelowBar) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
        {formatWeight(targetWeight)} {unit} is lighter than the empty {formatWeight(effectiveBar)}{' '}
        {unit} bar — no plates needed.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <p className="text-sm text-gray-500">
          Bar {formatWeight(solution.barWeight)} {unit}
        </p>
        <p className="text-sm font-semibold text-gray-900">
          {formatWeight(solution.achievableWeight)} {unit} total
        </p>
      </div>

      {solution.perSide.length === 0 ? (
        <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
          Just the empty bar — no plates on either side.
        </p>
      ) : (
        <>
          <PlateStack solution={solution} />

          <ul className="mt-3 space-y-1">
            {solution.perSide.map((entry) => (
              <li key={entry.plate} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-gray-700">
                  <span
                    className={`h-3 w-3 rounded-sm ${
                      needsBorder(plateColor(entry.plate, unit)) ? 'border border-gray-300' : ''
                    }`}
                    style={{ backgroundColor: plateColor(entry.plate, unit) }}
                    aria-hidden="true"
                  />
                  {entry.plate} {unit}
                </span>
                <span className="font-medium tabular-nums text-gray-900">
                  × {entry.count} per side
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {!solution.isExact && (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">
          Closest loadable weight is {formatWeight(solution.achievableWeight)} {unit} —{' '}
          {formatWeight(Math.abs(solution.remainder))} {unit}{' '}
          {solution.remainder > 0 ? 'short of' : 'over'} your {formatWeight(targetWeight)} {unit}{' '}
          target.
        </p>
      )}
    </div>
  );
}
