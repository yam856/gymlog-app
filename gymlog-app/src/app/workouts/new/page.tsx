/**
 * "Start / Resume Workout" entry point (Task 2.1 + 2.4).
 *
 * On mount:
 *   - If a draft already exists in the local Zustand store (persisted via
 *     localStorage), we trust it and just render the active session.
 *   - Otherwise, we ask the server for (or create) the user's in-progress
 *     workout and hydrate the store from it — this is what makes a full
 *     page refresh/navigation-loss-then-return safe (R4).
 *
 * Feature 2 layers a generated plan and history memory on top:
 *   - `SuggestedSession` proposes today's exercises based on the weekly split.
 *   - `useLastPerformance` supplies each exercise's most recent numbers, which
 *     pre-fill the next set's inputs.
 *
 * Feature 5 adds progressive overload on top of that history: where Feature 2
 * answers "what did I do last time", `suggestProgression` answers "what should
 * I do now". It is offered rather than applied, because the formula doesn't
 * know about a bad night's sleep or a planned deload.
 */
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shell } from '@/components/layout';
import { Button, Card, Skeleton } from '@/components/ui';
import {
  ExercisePicker,
  SetInput,
  RestTimer,
  SuggestedSession,
  ProgressionSuggestion
} from '@/components/forms';
import { ExerciseInfoButton } from '@/components/exercises';
import { useWorkoutState, useLastPerformance } from '@/hooks';
import { useToast } from '@/components/ui/Toast';
import { prefillForSetNumber } from '@/lib/history';
import { suggestProgression } from '@/lib/overload';
import type { Exercise, WeightUnit } from '@/types';

/** A progression target the user has opted into, keyed by workoutExercise id. */
type AppliedTarget = { reps: number; weight: number; unit: WeightUnit };

export default function ActiveWorkoutPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { activeWorkout, startWorkout, restoreFromServer, addExercise, addAndSaveSet, finishWorkout, discardWorkout } =
    useWorkoutState();

  const [isInitializing, setIsInitializing] = useState(true);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [activeRestExerciseId, setActiveRestExerciseId] = useState<string | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);
  const [appliedTargets, setAppliedTargets] = useState<Record<string, AppliedTarget>>({});

  const exerciseIds = activeWorkout?.exercises.map((exercise) => exercise.exerciseId) ?? [];
  const { byExerciseId: historyByExerciseId, prime } = useLastPerformance(exerciseIds);

  useEffect(() => {
    let isCancelled = false;

    async function initialize() {
      try {
        if (activeWorkout) {
          // Reconcile with server in case another tab/device changed it.
          await restoreFromServer(activeWorkout.id);
        } else {
          await startWorkout();
        }
      } catch {
        if (!isCancelled) showToast({ message: 'Failed to load workout. Please retry.', variant: 'error' });
      } finally {
        if (!isCancelled) setIsInitializing(false);
      }
    }

    initialize();
    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAddExercise(exercise: { id: string; name: string; exerciseId?: string; exerciseName?: string } | Exercise) {
    if (!activeWorkout) return;
    const exId = 'exerciseId' in exercise && exercise.exerciseId ? exercise.exerciseId : exercise.id;
    const exName = 'exerciseName' in exercise && exercise.exerciseName ? exercise.exerciseName : exercise.name;
    try {
      await addExercise(activeWorkout.id, exId, exName);
    } catch {
      showToast({ message: `Failed to add ${exName || 'exercise'}.`, variant: 'error' });
    }
  }

  async function handleSelectExercise(exercise: Exercise) {
    await handleAddExercise(exercise);
  }

  async function handleAddSuggested(exercise: { id: string; name: string; exerciseId?: string; exerciseName?: string }) {
    await handleAddExercise(exercise);
  }

  async function handleLogSet(
    workoutExerciseId: string,
    values: { reps: number; weight: number; unit: 'kg' | 'lb'; rpe: number | null }
  ) {
    try {
      const saved = await addAndSaveSet(workoutExerciseId, values);
      if (saved.isPersonalRecord) {
        showToast({ message: 'New Personal Record!', variant: 'success' });
      }
      setActiveRestExerciseId(workoutExerciseId);
    } catch (error) {
      showToast({ message: error instanceof Error ? error.message : 'Failed to log set.', variant: 'error' });
      throw error;
    }
  }

  async function handleFinish() {
    setIsFinishing(true);
    try {
      await finishWorkout();
      showToast({ message: 'Workout completed!', variant: 'success' });
      router.push('/dashboard');
    } catch {
      showToast({ message: 'Failed to finish workout.', variant: 'error' });
    } finally {
      setIsFinishing(false);
    }
  }

  function handleDiscard() {
    discardWorkout();
    router.push('/dashboard');
  }

  if (isInitializing || !activeWorkout) {
    return (
      <Shell>
        <div className="space-y-3">
          <Skeleton height="2rem" width="50%" />
          <Skeleton height="6rem" />
          <Skeleton height="6rem" />
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Active Workout</h1>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={handleDiscard}>
            Discard
          </Button>
          <Button size="sm" onClick={handleFinish} isLoading={isFinishing}>
            Finish
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <SuggestedSession
          onAddExercise={handleAddSuggested}
          onPrimeHistory={prime}
          existingExerciseIds={exerciseIds}
        />

        {activeWorkout.exercises.map((exercise) => {
          const lastPerformance = historyByExerciseId[exercise.exerciseId] ?? null;
          const nextSetNumber = exercise.sets.length + 1;

          const appliedTarget = appliedTargets[exercise.id] ?? null;
          // An overload target the user opted into outranks plain history pre-fill.
          const prefill = appliedTarget ?? prefillForSetNumber(lastPerformance, nextSetNumber);

          // Progression is measured against the last completed session, so the
          // offer is only meaningful before this session's first set is logged.
          const progression =
            exercise.sets.length === 0 ? suggestProgression(lastPerformance) : null;

          return (
            <Card key={exercise.id}>
              <div className="mb-1 flex items-start justify-between gap-2">
                <h2 className="font-semibold text-gray-900">{exercise.exerciseName}</h2>
                <ExerciseInfoButton name={exercise.exerciseName} exerciseId={exercise.exerciseId} />
              </div>
              {lastPerformance ? (
                <p className="mb-3 text-xs text-gray-500">
                  Last session ({lastPerformance.performedOn}):{' '}
                  {lastPerformance.sets
                    .map((set) => `${set.weight}${set.unit}×${set.reps}`)
                    .join(', ')}
                </p>
              ) : (
                <p className="mb-3 text-xs text-gray-400">No previous history for this exercise.</p>
              )}

              {progression && (
                <ProgressionSuggestion
                  suggestion={progression}
                  isApplied={appliedTarget !== null}
                  onApply={() =>
                    setAppliedTargets((prev) => ({
                      ...prev,
                      [exercise.id]: {
                        reps: progression.reps,
                        weight: progression.weight,
                        unit: progression.unit
                      }
                    }))
                  }
                />
              )}

              <div className="space-y-2">
                {exercise.sets.map((set, index) => (
                  <div
                    key={set.id}
                    className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm"
                  >
                    <span className="font-semibold text-gray-500">#{index + 1}</span>
                    <span className="font-medium text-gray-900">
                      {set.reps ?? '—'} reps &times; {set.weight ?? '—'} {set.unit}
                      {set.rpe !== null && set.rpe !== undefined ? ` @ RPE ${set.rpe}` : ''}
                    </span>
                    <span className="text-xs font-medium text-green-700">Logged</span>
                  </div>
                ))}

                <SetInput
                  // Remount on apply so the target reliably seeds the inputs,
                  // even if the row had already been touched.
                  key={`next-${exercise.id}-${nextSetNumber}-${appliedTarget ? 'target' : 'history'}`}
                  setNumber={nextSetNumber}
                  onSubmit={(values) => handleLogSet(exercise.id, values)}
                  prefill={prefill}
                  prefillNote={
                    prefill
                      ? appliedTarget
                        ? `Progression target applied (${prefill.weight} ${prefill.unit} × ${prefill.reps})`
                        : `Pre-filled from your last session (${prefill.weight} ${prefill.unit} × ${prefill.reps})`
                      : undefined
                  }
                />
              </div>

              {activeRestExerciseId === exercise.id && (
                <div className="mt-3">
                  <RestTimer autoStart defaultDurationSeconds={90} onDismiss={() => setActiveRestExerciseId(null)} />
                </div>
              )}
            </Card>
          );
        })}

        <Button variant="secondary" fullWidth onClick={() => setIsPickerOpen(true)}>
          + Add Exercise
        </Button>
      </div>

      <ExercisePicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={handleSelectExercise}
      />
    </Shell>
  );
}
