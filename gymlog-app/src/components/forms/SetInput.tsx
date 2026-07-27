/**
 * SetInput - a single row for logging one set (reps, weight, unit toggle,
 * optional RPE). Used inside the active WorkoutExercise card (Task 2.3).
 *
 * Feature 2 adds `prefill`: the reps/weight/unit the user logged the last
 * time they performed this exercise. Pre-filled values are applied only
 * while the row is untouched, so async-arriving history never overwrites
 * something the user has already typed.
 *
 * Validation is delegated to `validateSetInput` (shared client/server rule
 * source) and surfaced inline per-field.
 */
'use client';

import { useEffect, useState } from 'react';
import { Button, Input } from '@/components/ui';
import { validateSetInput } from '@/lib/validation';
import type { WeightUnit } from '@/types';

export interface SetInputValues {
  reps: string;
  weight: string;
  unit: WeightUnit;
  rpe: string;
}

export interface SetInputPrefill {
  reps: number;
  weight: number;
  unit: WeightUnit;
}

export interface SetInputProps {
  setNumber: number;
  isPersonalRecord?: boolean;
  onSubmit: (values: { reps: number; weight: number; unit: WeightUnit; rpe: number | null }) => Promise<void> | void;
  onRemove?: () => void;
  defaultUnit?: WeightUnit;
  /** Values carried over from the user's most recent execution of this exercise. */
  prefill?: SetInputPrefill | null;
  /** Short caption explaining where the pre-filled numbers came from. */
  prefillNote?: string;
}

export function SetInput({
  setNumber,
  isPersonalRecord,
  onSubmit,
  onRemove,
  defaultUnit = 'kg',
  prefill,
  prefillNote
}: SetInputProps) {
  const [values, setValues] = useState<SetInputValues>(() => ({
    reps: prefill ? String(prefill.reps) : '',
    weight: prefill ? String(prefill.weight) : '',
    unit: prefill?.unit ?? defaultUnit,
    rpe: ''
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // History is fetched asynchronously, so it can land after first paint.
  // Only seed an untouched, unsubmitted row.
  useEffect(() => {
    if (!prefill || isDirty || isCompleted) return;
    setValues((prev) => ({
      ...prev,
      reps: String(prefill.reps),
      weight: String(prefill.weight),
      unit: prefill.unit
    }));
  }, [prefill?.reps, prefill?.weight, prefill?.unit, isDirty, isCompleted]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleChange<K extends keyof SetInputValues>(key: K, value: SetInputValues[K]) {
    setIsDirty(true);
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleComplete() {
    const validation = validateSetInput(values);
    setErrors(validation.errors);
    if (!validation.valid) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        reps: Number(values.reps),
        weight: Number(values.weight),
        unit: values.unit,
        rpe: values.rpe === '' ? null : Number(values.rpe)
      });
      setIsCompleted(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className={`rounded-lg border p-2 ${isCompleted ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}
    >
      <div className="grid grid-cols-[auto_1fr_1fr_auto_auto] items-end gap-2">
        <div className="flex h-10 w-8 items-center justify-center text-sm font-semibold text-gray-500">
          #{setNumber}
        </div>

        <Input
          type="number"
          inputMode="numeric"
          placeholder="Reps"
          value={values.reps}
          onChange={(e) => handleChange('reps', e.target.value)}
          error={errors.reps}
          disabled={isCompleted}
          aria-label={`Reps for set ${setNumber}`}
        />

        <Input
          type="number"
          inputMode="decimal"
          placeholder="Weight"
          value={values.weight}
          onChange={(e) => handleChange('weight', e.target.value)}
          error={errors.weight}
          disabled={isCompleted}
          aria-label={`Weight for set ${setNumber}`}
        />

        <button
          type="button"
          onClick={() => handleChange('unit', values.unit === 'kg' ? 'lb' : 'kg')}
          disabled={isCompleted}
          className="h-10 rounded-lg border border-gray-300 px-2 text-sm font-medium text-gray-700 disabled:opacity-50"
          aria-label="Toggle weight unit"
        >
          {values.unit}
        </button>

        {isCompleted ? (
          <div className="flex h-10 items-center gap-1 text-sm font-medium text-green-700">
            {isPersonalRecord && <span title="New Personal Record!">PR</span>}
            Done
          </div>
        ) : (
          <div className="flex gap-1">
            <Button size="sm" onClick={handleComplete} isLoading={isSubmitting}>
              Log
            </Button>
            {onRemove && (
              <Button size="sm" variant="ghost" onClick={onRemove} aria-label="Remove set">
                Remove
              </Button>
            )}
          </div>
        )}
      </div>

      {!isCompleted && prefillNote && (
        <p className="mt-1 pl-10 text-xs text-gray-500">{prefillNote}</p>
      )}
    </div>
  );
}
