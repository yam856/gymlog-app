/**
 * Shared API contract types for Feature 2 — the automated session builder
 * and the weight/rep memory endpoints.
 *
 * The underlying computation shapes live with their pure implementations
 * (`@/lib/planner`, `@/lib/history`); these are type-only re-exports so
 * client components can consume the API without importing server logic.
 */
import type { MovementPattern } from '@/lib/planner';
import type { LastPerformance } from '@/lib/history';
import type { EquipmentType, MuscleGroup } from './exercise';

export type { MovementPattern, LastPerformance };

export interface SuggestedExercise {
  exerciseId: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  category: string | null;
  imageUrl?: string | null;
  lastPerformance: LastPerformance | null;
}

export interface WorkoutSuggestionResponse {
  /** Movement pattern the generated plan trains. */
  pattern: MovementPattern;
  patternLabel: string;
  /** Human-readable explanation of why this pattern was chosen. */
  rationale: string;
  /** Patterns already trained in the current (Monday-start) week. */
  patternsTrainedThisWeek: MovementPattern[];
  sessionsThisWeek: number;
  exercises: SuggestedExercise[];
}

export interface LastPerformanceResponse {
  exerciseId: string;
  lastPerformance: LastPerformance | null;
}
