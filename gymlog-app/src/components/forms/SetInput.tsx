/**
 * SetInput - a single row for logging one set (reps, weight, unit toggle,
 * optional RPE). Used inside the active WorkoutExercise card (Task 2.3).
 *
 * Feature 2 adds `prefill`: the reps/weight/unit the user logged the last
 * time they performed this exercise. Pre-filled values are applied only
 * while the row is untouched, so async-arriving history never overwrites
 * something the user has already typed.
 *
 * Feature 5 adds two optional aids behind disclosure controls, so the default
 * row stays a one-glance, one-tap affair mid-set:
 *   - Effort: grade the set on the RPE or RIR scale (stored as RPE).
 *   - Plates: what to load per side for the weight currently entered.
 *
 * Validation is delegated to `validateSetInput` (shared client/server rule
 * source) and surfaced inline per-field.
 */
'use client';

import { useEffect, useState } from 'react';
import { Button, Input, Modal } from '@/components/ui';
import { validateSetInput } from '@/lib/validation';
import { parseNumericInput } from '@/lib/utils';
import { formatEffort } from '@/lib/rpe';
import { EffortPicker } from './EffortPicker';
import { PlateCalculator } from './PlateCalculator';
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
  const [isEffortOpen, setIsEffortOpen] = useState(false);
  const [isPlatesOpen, setIsPlatesOpen] = useState(false);

  const rpeValue = values.rpe === '' ? null : Number(values.rpe);
  const weightValue = parseNumericInput(values.weight);
  const canShowPlates = weightValue !== null && weightValue > 0;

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
          <div className="flex h-10 items-center gap-1.5 text-sm font-medium text-green-700">
            {isPersonalRecord && <span title="New Personal Record!">PR</span>}
            {rpeValue !== null && (
              <span className="text-xs font-normal text-gray-500">{formatEffort(rpeValue)}</span>
            )}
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

      {!isCompleted && (
        <>
          <div className="mt-1.5 flex items-center gap-3 pl-10">
            <button
              type="button"
              onClick={() => setIsEffortOpen((open) => !open)}
              aria-expanded={isEffortOpen}
              className="text-xs font-medium text-brand-700 hover:underline"
            >
              {rpeValue !== null ? formatEffort(rpeValue) : 'Effort'}
            </button>

            <button
              type="button"
              onClick={() => setIsPlatesOpen(true)}
              disabled={!canShowPlates}
              title={canShowPlates ? undefined : 'Enter a weight first'}
              className="text-xs font-medium text-brand-700 hover:underline disabled:text-gray-300 disabled:no-underline"
            >
              Plates
            </button>
          </div>

          {isEffortOpen && (
            <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50 p-2">
              <EffortPicker
                value={rpeValue}
                idPrefix={`set-${setNumber}`}
                onChange={(rpe) => handleChange('rpe', rpe === null ? '' : String(rpe))}
              />
              {errors.rpe && (
                <p className="mt-1 text-xs text-red-600" role="alert">
                  {errors.rpe}
                </p>
              )}
            </div>
          )}

          <Modal
            isOpen={isPlatesOpen}
            onClose={() => setIsPlatesOpen(false)}
            title={`Plate loading — ${values.weight || 0} ${values.unit}`}
          >
            {canShowPlates && <PlateCalculator targetWeight={weightValue} unit={values.unit} />}
          </Modal>
        </>
      )}
    </div>
  );
}
