/**
 * GET /api/dashboard — Aggregate widgets for the dashboard (Task 3.5):
 * this week's volume, current streak, and last completed workout summary.
 */
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { computeTotalVolume, filterWorkoutsWithinDays, computeStreakDays, computeDurationMinutes } from '@/lib/analytics';
import { calculateVolume } from '@/lib/utils';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const completedWorkouts = await prisma.workout.findMany({
    where: { userId, status: 'completed' },
    orderBy: { startedAt: 'desc' },
    include: { workoutExercises: { include: { sets: true, exercise: true } } }
  });

  const thisWeekWorkouts = filterWorkoutsWithinDays(completedWorkouts, 7);
  const weeklyVolume = computeTotalVolume(thisWeekWorkouts);
  const streakDays = computeStreakDays(completedWorkouts.map((w) => w.startedAt));

  const lastWorkout = completedWorkouts[0] ?? null;

  return NextResponse.json({
    weeklyVolume,
    streakDays,
    totalCompletedWorkouts: completedWorkouts.length,
    lastWorkout: lastWorkout
      ? {
          id: lastWorkout.id,
          startedAt: lastWorkout.startedAt.toISOString(),
          finishedAt: lastWorkout.finishedAt ? lastWorkout.finishedAt.toISOString() : null,
          durationMinutes: computeDurationMinutes(lastWorkout.startedAt, lastWorkout.finishedAt),
          exerciseCount: lastWorkout.workoutExercises.length,
          totalVolume: calculateVolume(
            lastWorkout.workoutExercises.flatMap((we) => we.sets.filter((s) => s.completedAt !== null))
          )
        }
      : null
  });
}
