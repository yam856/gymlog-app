/**
 * Phase 0.2 / 2.4 — Canonical global store for the active (in-progress)
 * workout. This is the ONLY global state pattern in the app (see
 * `./README.md`). It is persisted to localStorage so that a page refresh
 * or accidental navigation never loses in-progress logging data.
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Workout, WorkoutExerciseEntry, SetEntry, WeightUnit } from '@/types';

export const ACTIVE_WORKOUT_STORAGE_KEY = 'gymlog-active-workout';

interface DraftSet {
  id: string;
  reps: number | null;
  weight: number | null;
  unit: WeightUnit;
  rpe: number | null;
  completed: boolean;
}

interface DraftWorkoutExercise {
  id: string; // matches WorkoutExercise.id once persisted server-side
  exerciseId: string;
  exerciseName: string;
  imageUrl?: string | null;
  muscleGroup?: string | null;
  superSetGroupId?: string | null;
  superSetStation?: string | null;
  order: number;
  sets: DraftSet[];
}

interface DraftWorkout {
  id: string; // matches Workout.id
  startedAt: string;
  isExpressSuperSet?: boolean;
  exercises: DraftWorkoutExercise[];
}

interface RestTimerState {
  isRunning: boolean;
  durationSeconds: number;
  remainingSeconds: number;
}

interface WorkoutState {
  activeWorkout: DraftWorkout | null;
  restTimer: RestTimerState;

  // Lifecycle
  startWorkout: (workoutId: string) => void;
  hydrateWorkout: (workout: Workout) => void;
  finishWorkout: () => void;
  discardWorkout: () => void;

  // Exercises
  addExercise: (
    workoutExerciseId: string,
    exerciseId: string,
    exerciseName: string,
    imageUrl?: string | null,
    muscleGroup?: string | null,
    superSetGroupId?: string | null,
    superSetStation?: string | null,
    initialSets?: DraftSet[]
  ) => void;
  removeExercise: (workoutExerciseId: string) => void;

  // Sets
  addSet: (workoutExerciseId: string) => string;
  updateSet: (workoutExerciseId: string, setId: string, patch: Partial<Omit<DraftSet, 'id'>>) => void;
  removeSet: (workoutExerciseId: string, setId: string) => void;
  completeSet: (workoutExerciseId: string, setId: string) => void;

  // Rest timer
  startRestTimer: (durationSeconds: number) => void;
  tickRestTimer: () => void;
  stopRestTimer: () => void;
}

function generateLocalId(): string {
  return `local_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function mapServerWorkoutToDraft(workout: Workout): DraftWorkout {
  return {
    id: workout.id,
    startedAt: workout.startedAt,
    exercises: workout.workoutExercises
      .sort((a, b) => a.order - b.order)
      .map((we: WorkoutExerciseEntry) => ({
        id: we.id,
        exerciseId: we.exerciseId,
        exerciseName: we.exercise.name,
        imageUrl: we.exercise.imageUrl,
        muscleGroup: we.exercise.muscleGroup,
        order: we.order,
        sets: we.sets.map((set: SetEntry) => ({
          id: set.id,
          reps: set.reps,
          weight: set.weight,
          unit: set.unit,
          rpe: set.rpe,
          completed: set.completedAt !== null
        }))
      }))
  };
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      activeWorkout: null,
      restTimer: { isRunning: false, durationSeconds: 0, remainingSeconds: 0 },

      startWorkout: (workoutId) =>
        set({
          activeWorkout: {
            id: workoutId,
            startedAt: new Date().toISOString(),
            exercises: []
          }
        }),

      hydrateWorkout: (workout) => set({ activeWorkout: mapServerWorkoutToDraft(workout) }),

      finishWorkout: () => set({ activeWorkout: null, restTimer: { isRunning: false, durationSeconds: 0, remainingSeconds: 0 } }),

      discardWorkout: () => set({ activeWorkout: null }),

      addExercise: (
        workoutExerciseId,
        exerciseId,
        exerciseName,
        imageUrl,
        muscleGroup,
        superSetGroupId,
        superSetStation,
        initialSets = []
      ) => {
        const current = get().activeWorkout;
        if (!current) return;
        const nextOrder = current.exercises.length;
        set({
          activeWorkout: {
            ...current,
            exercises: [
              ...current.exercises,
              {
                id: workoutExerciseId,
                exerciseId,
                exerciseName,
                imageUrl,
                muscleGroup,
                superSetGroupId,
                superSetStation,
                order: nextOrder,
                sets: initialSets
              }
            ]
          }
        });
      },

      removeExercise: (workoutExerciseId) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.filter((exercise) => exercise.id !== workoutExerciseId)
          }
        });
      },

      addSet: (workoutExerciseId) => {
        const current = get().activeWorkout;
        const newSetId = generateLocalId();
        if (!current) return newSetId;

        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((exercise) => {
              if (exercise.id !== workoutExerciseId) return exercise;
              const lastSet = exercise.sets[exercise.sets.length - 1];
              return {
                ...exercise,
                sets: [
                  ...exercise.sets,
                  {
                    id: newSetId,
                    reps: lastSet?.reps ?? null,
                    weight: lastSet?.weight ?? null,
                    unit: lastSet?.unit ?? 'kg',
                    rpe: lastSet?.rpe ?? null,
                    completed: false
                  }
                ]
              };
            })
          }
        });

        return newSetId;
      },

      updateSet: (workoutExerciseId, setId, patch) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((exercise) =>
              exercise.id === workoutExerciseId
                ? {
                    ...exercise,
                    sets: exercise.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s))
                  }
                : exercise
            )
          }
        });
      },

      removeSet: (workoutExerciseId, setId) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((exercise) =>
              exercise.id === workoutExerciseId
                ? { ...exercise, sets: exercise.sets.filter((s) => s.id !== setId) }
                : exercise
            )
          }
        });
      },

      completeSet: (workoutExerciseId, setId) => {
        get().updateSet(workoutExerciseId, setId, { completed: true });
      },

      startRestTimer: (durationSeconds) =>
        set({ restTimer: { isRunning: true, durationSeconds, remainingSeconds: durationSeconds } }),

      tickRestTimer: () => {
        const { restTimer } = get();
        if (!restTimer.isRunning) return;
        const nextRemaining = restTimer.remainingSeconds - 1;
        if (nextRemaining <= 0) {
          set({ restTimer: { ...restTimer, isRunning: false, remainingSeconds: 0 } });
        } else {
          set({ restTimer: { ...restTimer, remainingSeconds: nextRemaining } });
        }
      },

      stopRestTimer: () =>
        set({ restTimer: { isRunning: false, durationSeconds: 0, remainingSeconds: 0 } })
    }),
    {
      name: ACTIVE_WORKOUT_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ activeWorkout: state.activeWorkout })
    }
  )
);

export type { DraftWorkout, DraftWorkoutExercise, DraftSet };
