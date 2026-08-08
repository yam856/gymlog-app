/**
 * Shared type definitions for the Exercise Catalog domain.
 * Mirrors the Prisma `ExerciseCatalog` model but decoupled from the ORM
 * so it can be safely imported by client components.
 */

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'glutes'
  | 'core'
  | 'cardio'
  | 'full_body';

export type EquipmentType =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'kettlebell'
  | 'band'
  | 'other';

export interface Exercise {
  id: string;
  name: string;
  description: string | null;
  imageUrl?: string | null;
  station?: string | null;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  category: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExerciseListResponse {
  exercises: Exercise[];
  total: number;
}

export interface ExerciseDetailResponse {
  exercise: Exercise;
  personalBest: {
    maxWeight: number | null;
    maxReps: number | null;
    unit: 'kg' | 'lb';
  } | null;
}

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'legs',
  'glutes',
  'core',
  'cardio',
  'full_body'
];

export const EQUIPMENT_TYPES: EquipmentType[] = [
  'barbell',
  'dumbbell',
  'machine',
  'cable',
  'bodyweight',
  'kettlebell',
  'band',
  'other'
];
