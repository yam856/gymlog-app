/**
 * Shared type definitions for the Workout Logging domain.
 */
import type { Exercise } from './exercise';

export type WorkoutStatus = 'in_progress' | 'completed';
export type WeightUnit = 'kg' | 'lb';

export interface SetEntry {
  id: string;
  workoutExerciseId: string;
  setNumber: number;
  reps: number;
  weight: number;
  unit: WeightUnit;
  rpe: number | null;
  isPersonalRecord: boolean;
  completedAt: string | null;
}

export interface WorkoutExerciseEntry {
  id: string;
  workoutId: string;
  exerciseId: string;
  order: number;
  exercise: Exercise;
  sets: SetEntry[];
}

export interface Workout {
  id: string;
  userId: string;
  status: WorkoutStatus;
  startedAt: string;
  finishedAt: string | null;
  notes: string | null;
  workoutExercises: WorkoutExerciseEntry[];
}

export interface WorkoutSummary {
  id: string;
  status: WorkoutStatus;
  startedAt: string;
  finishedAt: string | null;
  exerciseCount: number;
  totalVolume: number;
  durationMinutes: number | null;
}

export interface WorkoutListResponse {
  workouts: WorkoutSummary[];
  total: number;
  page: number;
  pageSize: number;
}

/** Payload for creating a new set on a workout exercise (draft or persisted). */
export interface CreateSetInput {
  workoutExerciseId: string;
  reps: number;
  weight: number;
  unit: WeightUnit;
  rpe?: number | null;
}

/** Payload for adding an exercise to an active workout. */
export interface AddExerciseInput {
  workoutId: string;
  exerciseId: string;
}
