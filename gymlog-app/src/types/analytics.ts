/**
 * Shared API contract types for Feature 4 — progress analytics.
 * The computation shapes live with their pure implementations in
 * `@/lib/progressAnalytics`; these are type-only re-exports.
 */
import type {
  E1rmSeries,
  MuscleGroupProgression,
  PatternSummary,
  PatternWeekPoint
} from '@/lib/progressAnalytics';

export type { E1rmSeries, MuscleGroupProgression, PatternSummary, PatternWeekPoint };

export interface ProgressAnalyticsResponse {
  /** Size of the weekly window the series were computed over. */
  weeks: number;
  totalCompletedSets: number;
  /** Per-exercise e1RM trajectories for the user's most-trained compounds. */
  anchorLifts: E1rmSeries[];
  /** How many exercises have any e1RM-valid history at all. */
  trackedExerciseCount: number;
  /** Weekly volume/strength indexed to each muscle group's own baseline. */
  muscleGroups: MuscleGroupProgression[];
  /** Totals and first-to-latest change per movement pattern. */
  patternSummaries: PatternSummary[];
  /** Weekly volume broken out per movement pattern. */
  patternWeeks: PatternWeekPoint[];
}
