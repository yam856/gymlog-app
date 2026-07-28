/**
 * EffortPicker — Feature 5 (RPE / RIR tracking).
 *
 * Lifters think in one scale or the other, so both are offered and the
 * component converts: only RPE is ever emitted, because that is the column
 * that exists. Switching scales re-labels the same underlying value rather
 * than clearing it.
 *
 * Effort is optional — logging a set must never be gated on grading it — so
 * the current selection can always be cleared.
 */
'use client';

import { useState } from 'react';
import {
  RIR_OPTIONS,
  RPE_OPTIONS,
  describeEffort,
  fromStoredRpe,
  scaleLabel,
  toStoredRpe,
  type EffortScale
} from '@/lib/rpe';

export interface EffortPickerProps {
  /** Stored RPE, or null when the set has not been graded. */
  value: number | null;
  onChange: (rpe: number | null) => void;
  disabled?: boolean;
  /** Distinguishes option ids when several pickers share a page. */
  idPrefix?: string;
}

const SCALES: EffortScale[] = ['rpe', 'rir'];

export function EffortPicker({ value, onChange, disabled, idPrefix = 'effort' }: EffortPickerProps) {
  const [scale, setScale] = useState<EffortScale>('rpe');

  const options: readonly number[] = scale === 'rir' ? RIR_OPTIONS : RPE_OPTIONS;
  const displayValue = value === null ? null : fromStoredRpe(value, scale);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-gray-600">
          Effort <span className="font-normal text-gray-400">(optional)</span>
        </span>

        <div
          className="inline-flex rounded-md border border-gray-200"
          role="group"
          aria-label="Effort scale"
        >
          {SCALES.map((entry) => (
            <button
              key={entry}
              type="button"
              onClick={() => setScale(entry)}
              aria-pressed={scale === entry}
              disabled={disabled}
              className={`px-2 py-0.5 text-[11px] font-semibold transition-colors first:rounded-l-md last:rounded-r-md disabled:opacity-50 ${
                scale === entry ? 'bg-brand-50 text-brand-700' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {scaleLabel(entry)}
            </button>
          ))}
        </div>
      </div>

      <div
        className="-mx-0.5 flex flex-wrap gap-1"
        role="radiogroup"
        aria-label={`${scaleLabel(scale)} value`}
      >
        {options.map((option) => {
          const stored = toStoredRpe(option, scale);
          const isSelected = displayValue === option;

          return (
            <button
              key={`${idPrefix}-${scale}-${option}`}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              // Re-selecting clears, so a mis-tap is one tap to undo.
              onClick={() => onChange(isSelected ? null : stored)}
              className={`min-w-[2.25rem] rounded-md border px-1.5 py-1 text-xs font-semibold tabular-nums transition-colors disabled:opacity-50 ${
                isSelected
                  ? 'border-brand-500 bg-brand-600 text-white'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

      <p className="mt-1 text-[11px] text-gray-500">
        {value === null ? 'Tap a value to grade this set.' : describeEffort(value)}
      </p>
    </div>
  );
}
