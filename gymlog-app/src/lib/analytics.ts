/**
 * Phase 3.5 — Dashboard aggregate calculations.
 * Pure functions operating on plain data structures so they are unit
 * testable independent of Prisma/DB.
 */
import { calculateVolume } from './utils';

export interface WorkoutForAggregation {
  startedAt: Date | string;
  finishedAt: Date | string | null;
  workoutExercises: Array<{
    sets: Array<{ reps: number; weight: number; completedAt: Date | string | null }>;
  }>;
}

/** Total training volume (sum of reps*weight across all completed sets) within the given workouts. */
export function computeTotalVolume(workouts: WorkoutForAggregation[]): number {
  let total = 0;
  for (const workout of workouts) {
    for (const we of workout.workoutExercises) {
      total += calculateVolume(we.sets.filter((s) => s.completedAt !== null));
    }
  }
  return total;
}

/** Filter workouts to only those started within the last N days (relative to `now`). */
export function filterWorkoutsWithinDays<T extends { startedAt: Date | string }>(
  workouts: T[],
  days: number,
  now: Date = new Date()
): T[] {
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - days);
  return workouts.filter((w) => new Date(w.startedAt) >= cutoff);
}

/**
 * Compute the current workout streak in days: consecutive calendar days
 * (walking backwards from today) that have at least one completed workout.
 * Breaks as soon as a day is missed.
 */
export function computeStreakDays(
  completedWorkoutDates: Array<Date | string>,
  today: Date = new Date()
): number {
  const dateStrings = new Set(
    completedWorkoutDates.map((d) => new Date(d).toISOString().slice(0, 10))
  );

  let streak = 0;
  const cursor = new Date(today);

  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (dateStrings.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

/** Compute duration in minutes between startedAt and finishedAt, or null if not finished. */
export function computeDurationMinutes(
  startedAt: Date | string,
  finishedAt: Date | string | null
): number | null {
  if (!finishedAt) return null;
  const ms = new Date(finishedAt).getTime() - new Date(startedAt).getTime();
  return Math.max(0, Math.round(ms / 60000));
}
