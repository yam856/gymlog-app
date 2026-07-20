/**
 * "Start / Resume Workout" entry point (Task 2.1 + 2.4).
 *
 * On mount:
 *   - If a draft already exists in the local Zustand store (persisted via
 *     localStorage), we trust it and just render the active session.
 *   - Otherwise, we ask the server for (or create) the user's in-progress
 *     workout and hydrate the store from it — this is what makes a full
 *     page refresh/navigation-loss-then-return safe (R4).
 */
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shell } from '@/components/layout';
import { Button, Card, Skeleton } from '@/components/ui';
import { ExercisePicker, SetInput, RestTimer } from '@/components/forms';
import { useWorkoutState } from '@/hooks';
import { useToast } from '@/components/ui/Toast';
import type { Exercise } from '@/types';

export default function ActiveWorkoutPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { activeWorkout, startWorkout, restoreFromServer, addExercise, addAndSaveSet, finishWorkout, discardWorkout } =
    useWorkoutState();

  const [isInitializing, setIsInitializing] = useState(true);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [activeRestExerciseId, setActiveRestExerciseId] = useState<string | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);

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

  async function handleSelectExercise(exercise: Exercise) {
    if (!activeWorkout) return;
    try {
      await addExercise(activeWorkout.id, exercise.id, exercise.name);
    } catch {
      showToast({ message: 'Failed to add exercise.', variant: 'error' });
    }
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
        {activeWorkout.exercises.map((exercise) => (
          <Card key={exercise.id}>
            <h2 className="mb-3 font-semibold text-gray-900">{exercise.exerciseName}</h2>

            <div className="space-y-2">
              {exercise.sets.map((set, index) => (
                <SetInput
                  key={set.id}
                  setNumber={index + 1}
                  onSubmit={(values) => handleLogSet(exercise.id, values)}
                />
              ))}

              <SetInput
                setNumber={exercise.sets.length + 1}
                onSubmit={(values) => handleLogSet(exercise.id, values)}
              />
            </div>

            {activeRestExerciseId === exercise.id && (
              <div className="mt-3">
                <RestTimer autoStart defaultDurationSeconds={60} onDismiss={() => setActiveRestExerciseId(null)} />
              </div>
            )}
          </Card>
        ))}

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
