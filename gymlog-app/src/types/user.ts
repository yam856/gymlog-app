/**
 * Shared type definitions for User and Onboarding domain.
 */

export type WorkoutSplit = 'UPPER_LOWER' | 'PUSH_PULL' | 'PPL' | 'FULL_BODY';

export interface UserPreferences {
  workoutSplit?: WorkoutSplit | null;
  daysPerWeek?: number | null;
  fitnessGoal?: string | null;
  height?: number | null;
  weight?: number | null;
}

export interface UserProfile extends UserPreferences {
  id: string;
  email: string;
  name?: string | null;
  createdAt: string;
  updatedAt: string;
}
