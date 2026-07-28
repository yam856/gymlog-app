/**
 * ProgressionSuggestion — Feature 5 (progressive overload).
 *
 * Surfaces the next target for an exercise and lets the user take it in one
 * tap. Deliberately opt-in rather than silently overwriting the Feature 2
 * history pre-fill: the suggestion is a recommendation from a formula, and
 * the lifter knows things it doesn't (sleep, a tweaked shoulder, a deload).
 */
'use client';

import { Button } from '@/components/ui';
import { describeProgressionDelta, type OverloadSuggestion } from '@/lib/overload';

export interface ProgressionSuggestionProps {
  suggestion: OverloadSuggestion;
  /** Applies the target to the next set's inputs. */
  onApply: () => void;
  /** True once applied, so the control reads as done rather than repeatable. */
  isApplied?: boolean;
}

const ACTION_STYLES: Record<OverloadSuggestion['action'], string> = {
  increase_weight: 'border-green-200 bg-green-50',
  increase_reps: 'border-brand-200 bg-brand-50',
  hold: 'border-gray-200 bg-gray-50'
};

const BADGE_STYLES: Record<OverloadSuggestion['action'], string> = {
  increase_weight: 'bg-green-600 text-white',
  increase_reps: 'bg-brand-600 text-white',
  hold: 'bg-gray-500 text-white'
};

export function ProgressionSuggestion({
  suggestion,
  onApply,
  isApplied = false
}: ProgressionSuggestionProps) {
  return (
    <div className={`mb-3 rounded-lg border p-2.5 ${ACTION_STYLES[suggestion.action]}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                BADGE_STYLES[suggestion.action]
              }`}
            >
              {describeProgressionDelta(suggestion)}
            </span>
            <span className="text-sm font-semibold text-gray-900">
              {suggestion.weight} {suggestion.unit} × {suggestion.reps}
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-600">{suggestion.reason}</p>
        </div>

        <Button size="sm" variant={isApplied ? 'ghost' : 'secondary'} onClick={onApply} disabled={isApplied}>
          {isApplied ? 'Applied' : 'Use'}
        </Button>
      </div>
    </div>
  );
}
