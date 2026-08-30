/**
 * SuggestedSession — Feature 2: Automated Session Builder.
 *
 * Rendered at the top of the active-workout screen so starting a session is
 * never a blank canvas: the server infers today's slot in the user's weekly
 * Push/Pull/Legs split and proposes a balanced exercise list, each annotated
 * with the weight/reps last logged for it.
 *
 * The user stays in control — every suggestion can be added individually,
 * the whole plan can be added at once, or the card can be dismissed.
 */
'use client';

import { useEffect, useState } from 'react';
import { Button, Card, CardHeader, CardTitle, SkeletonList } from '@/components/ui';
import { ExerciseInfoButton } from '@/components/exercises';
import { api } from '@/lib/api';
import type { LastPerformance, SuggestedExercise, WorkoutSuggestionResponse } from '@/types';

export interface SuggestedSessionProps {
  /** Adds one suggested exercise to the active workout. */
  onAddExercise: (exercise: { id: string; name: string; exerciseId: string; exerciseName: string }) => Promise<void>;
  /** Called once per suggestion so the parent can cache its history for pre-fill. */
  onPrimeHistory?: (exerciseId: string, lastPerformance: LastPerformance | null) => void;
  /** Exercise ids already present in the workout — filtered out of the plan. */
  existingExerciseIds: string[];
}

function describeLastPerformance(lastPerformance: LastPerformance | null): string {
  if (!lastPerformance) return 'No history yet — first time logging this.';
  const { topSet, sets, performedOn } = lastPerformance;
  return `Last on ${performedOn}: ${sets.length} set${sets.length === 1 ? '' : 's'}, top ${topSet.weight} ${topSet.unit} × ${topSet.reps}`;
}

export function SuggestedSession({
  onAddExercise,
  onPrimeHistory,
  existingExerciseIds
}: SuggestedSessionProps) {
  const [suggestion, setSuggestion] = useState<WorkoutSuggestionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [isAddingAll, setIsAddingAll] = useState(false);
  const [added, setAdded] = useState<string[]>([]);

  useEffect(() => {
    let isCancelled = false;

    // Always fetch fresh/dynamic suggestion to reflect latest user preferences
    api
      .get<WorkoutSuggestionResponse>('/api/workouts/suggestion', { cache: 'no-store' })
      .then((response) => {
        if (isCancelled) return;
        setSuggestion(response);
        response.exercises.forEach((exercise) =>
          onPrimeHistory?.(exercise.exerciseId, exercise.lastPerformance)
        );
      })
      .catch(() => {
        if (!isCancelled) setFailed(true);
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const alreadyPresent = new Set([...existingExerciseIds, ...added]);
  const remaining = (suggestion?.exercises ?? []).filter(
    (exercise) => !alreadyPresent.has(exercise.exerciseId)
  );

  async function handleAdd(exercise: SuggestedExercise) {
    setAddingId(exercise.exerciseId);
    try {
      await onAddExercise({
        id: exercise.exerciseId,
        name: exercise.name,
        exerciseId: exercise.exerciseId,
        exerciseName: exercise.name
      });
      setAdded((prev) => [...prev, exercise.exerciseId]);
    } finally {
      setAddingId(null);
    }
  }

  async function handleAddAll() {
    if (!suggestion) return;
    setIsAddingAll(true);
    try {
      for (const exercise of remaining) {
        // Sequential: the server assigns `order` from the current count.
        await onAddExercise({
          id: exercise.exerciseId,
          name: exercise.name,
          exerciseId: exercise.exerciseId,
          exerciseName: exercise.name
        });
        setAdded((prev) => [...prev, exercise.exerciseId]);
      }
      setIsDismissed(true);
    } finally {
      setIsAddingAll(false);
    }
  }

  if (isDismissed || failed) return null;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Building today&apos;s plan…</CardTitle>
        </CardHeader>
        <SkeletonList count={3} />
      </Card>
    );
  }

  if (!suggestion || remaining.length === 0) return null;

  return (
    <Card className="border-brand-200 bg-brand-50/40">
      <CardHeader>
        <CardTitle>Suggested: {suggestion.patternLabel} Day</CardTitle>
        <Button variant="ghost" size="sm" onClick={() => setIsDismissed(true)}>
          Dismiss
        </Button>
      </CardHeader>

      <p className="mb-3 text-sm text-gray-600">{suggestion.rationale}</p>

      <div className="space-y-2">
        {remaining.map((exercise) => (
          <div
            key={exercise.exerciseId}
            className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-2"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-gray-900">{exercise.name}</p>
              <p className="truncate text-xs text-gray-500">
                <span className="capitalize">{exercise.muscleGroup.replace('_', ' ')}</span> &middot;{' '}
                {describeLastPerformance(exercise.lastPerformance)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <ExerciseInfoButton
                name={exercise.name}
                label=""
                meta={{
                  muscleGroup: exercise.muscleGroup,
                  equipment: exercise.equipment,
                  category: exercise.category
                }}
              />
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleAdd(exercise)}
                isLoading={addingId === exercise.exerciseId}
                disabled={isAddingAll}
              >
                Add
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3">
        <Button fullWidth onClick={handleAddAll} isLoading={isAddingAll}>
          Add all {remaining.length} exercises
        </Button>
      </div>
    </Card>
  );
}
