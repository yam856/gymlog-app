/**
 * Shared serializers for API route handlers.
 *
 * Lives outside the route files because Next.js route modules may only export
 * HTTP method handlers and a fixed set of config values — exporting a helper
 * from a route.ts fails the production type check.
 */
import type { prisma } from '@/lib/db';

type WorkoutWithRelations = Awaited<ReturnType<typeof prisma.workout.findFirstOrThrow>> & {
  workoutExercises: Array<{
    id: string;
    workoutId: string;
    exerciseId: string;
    order: number;
    exercise: { id: string; name: string; description: string | null; imageUrl?: string | null; muscleGroup: string; equipment: string; category: string | null; createdAt: Date; updatedAt: Date };
    sets: Array<{ id: string; workoutExerciseId: string; setNumber: number; reps: number; weight: number; unit: string; rpe: number | null; isPersonalRecord: boolean; completedAt: Date | null }>;
  }>;
};

export function serializeWorkout(workout: WorkoutWithRelations) {
  return {
    id: workout.id,
    userId: workout.userId,
    status: workout.status,
    startedAt: workout.startedAt.toISOString(),
    finishedAt: workout.finishedAt ? workout.finishedAt.toISOString() : null,
    notes: workout.notes,
    workoutExercises: workout.workoutExercises.map((we) => ({
      id: we.id,
      workoutId: we.workoutId,
      exerciseId: we.exerciseId,
      order: we.order,
      exercise: {
        ...we.exercise,
        imageUrl: we.exercise.imageUrl ?? null,
        createdAt: we.exercise.createdAt.toISOString(),
        updatedAt: we.exercise.updatedAt.toISOString()
      },
      sets: we.sets.map((set) => ({
        ...set,
        completedAt: set.completedAt ? set.completedAt.toISOString() : null
      }))
    }))
  };
}
