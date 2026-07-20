/**
 * SetInput - a single row for logging one set (reps, weight, unit toggle,
 * optional RPE). Used inside the active WorkoutExercise card (Task 2.3).
 *
 * Validation is delegated to `validateSetInput` (shared client/server rule
 * source) and surfaced inline per-field.
 */
'use client';

import { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { validateSetInput } from '@/lib/validation';
import type { WeightUnit } from '@/types';

export interface SetInputValues {
  reps: string;
  weight: string;
  unit: WeightUnit;
  rpe: string;
}

export interface SetInputProps {
  setNumber: number;
  isPersonalRecord?: boolean;
  onSubmit: (values: { reps: number; weight: number; unit: WeightUnit; rpe: number | null }) => Promise<void> | void;
  onRemove?: () => void;
  defaultUnit?: WeightUnit;
}

export function SetInput({ setNumber, isPersonalRecord, onSubmit, onRemove, defaultUnit = 'kg' }: SetInputProps) {
  const [values, setValues] = useState<SetInputValues>({ reps: '', weight: '', unit: defaultUnit, rpe: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  function handleChange<K extends keyof SetInputValues>(key: K, value: SetInputValues[K]) {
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
      className={`grid grid-cols-[auto_1fr_1fr_auto_auto] items-end gap-2 rounded-lg border p-2 ${
        isCompleted ? 'border-green-200 bg-green-50' : 'border-gray-200'
      }`}
    >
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
  );
}
