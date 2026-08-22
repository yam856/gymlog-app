/**
 * useWorkoutState - the primary hook for the "log a workout" flow (Phase 2).
 *
 * Bridges the client-side `useWorkoutStore` (Zustand, localStorage-backed
 * draft) with the server API, so that every mutation:
 *   1. Optimistically updates the local store (instant UI feedback), then
 *   2. Persists to the server via the API,
 *   3. Reconciles ids (server is source of truth for persisted records).
 *
 * This satisfies R4 (draft persistence across refresh) while keeping the
 * server as the ultimate source of truth per `store/README.md` rule #2.
 */
'use client';

import { useCallback } from 'react';
import { useWorkoutStore } from '@/store/workoutStore';
import { api } from '@/lib/api';
import { validateSetInput } from '@/lib/validation';
import type { Workout, WeightUnit } from '@/types';

export function useWorkoutState() {
  const activeWorkout = useWorkoutStore((s) => s.activeWorkout);
  const store = useWorkoutStore();

  const startWorkout = useCallback(async () => {
    const workout = await api.post<Workout>('/api/workouts', {});
    store.startWorkout(workout.id);
    return workout;
  }, [store]);

  const restoreFromServer = useCallback(
    async (workoutId: string) => {
      const workout = await api.get<Workout>(`/api/workouts/${workoutId}`);
      store.hydrateWorkout(workout);
      return workout;
    },
    [store]
  );

  const addExercise = useCallback(
    async (workoutId: string, exerciseId: string, exerciseName?: string) => {
      const resolvedName = exerciseName || exerciseId;
      const workoutExercise = await api.post<{
        id: string;
        exerciseId?: string;
        sets?: Array<{
          id: string;
          reps: number | null;
          weight: number | null;
          unit: WeightUnit;
          rpe: number | null;
          completedAt: string | null;
        }>;
      }>(
        `/api/workouts/${workoutId}/exercises`,
        {
          exerciseId,
          exerciseName: resolvedName
        }
      );

      const serverSets =
        workoutExercise.sets?.map((s) => ({
          id: s.id,
          reps: s.reps,
          weight: s.weight,
          unit: s.unit || 'kg',
          rpe: s.rpe,
          completed: Boolean(s.completedAt)
        })) ?? [];

      store.addExercise(
        workoutExercise.id,
        workoutExercise.exerciseId || exerciseId,
        resolvedName,
        undefined,
        undefined,
        undefined,
        undefined,
        serverSets
      );
      return workoutExercise;
    },
    [store]
  );

  const addAndSaveSet = useCallback(
    async (workoutExerciseId: string, values: { reps: number; weight: number; unit: WeightUnit; rpe?: number | null }) => {
      const validation = validateSetInput(values);
      if (!validation.valid) {
        throw new Error(Object.values(validation.errors)[0]);
      }

      const localSetId = store.addSet(workoutExerciseId);
      store.updateSet(workoutExerciseId, localSetId, { ...values, completed: true });

      const savedSet = await api.post<{ id: string; isPersonalRecord: boolean }>(
        `/api/workouts/exercises/${workoutExerciseId}/sets`,
        values
      );

      // Reconcile local id with server id.
      store.removeSet(workoutExerciseId, localSetId);
      const finalId = store.addSet(workoutExerciseId);
      store.updateSet(workoutExerciseId, finalId, { ...values, completed: true });

      return savedSet;
    },
    [store]
  );

  const finishWorkout = useCallback(async () => {
    if (!activeWorkout) return;
    await api.patch(`/api/workouts/${activeWorkout.id}`, { status: 'completed' });
    store.finishWorkout();
  }, [activeWorkout, store]);

  const discardWorkout = useCallback(() => {
    store.discardWorkout();
  }, [store]);

  return {
    activeWorkout,
    startWorkout,
    restoreFromServer,
    addExercise,
    addAndSaveSet,
    finishWorkout,
    discardWorkout
  };
}
