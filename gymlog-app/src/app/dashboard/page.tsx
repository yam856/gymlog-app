/**
 * Dashboard page (Task 3.5). Server component that fetches aggregate
 * widgets directly via Prisma (no need to round-trip through the API route
 * from a server component) and renders inside the authenticated Shell.
 */
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { Shell } from '@/components/layout';
import { Card, CardHeader, CardTitle, Button, EmptyState } from '@/components/ui';
import { computeTotalVolume, filterWorkoutsWithinDays, computeStreakDays, computeDurationMinutes } from '@/lib/analytics';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/login');
  }
  const userId = (session.user as { id: string }).id;

  const completedWorkouts = await prisma.workout.findMany({
    where: { userId, status: 'completed' },
    orderBy: { startedAt: 'desc' },
    include: { workoutExercises: { include: { sets: true } } }
  });

  const activeWorkout = await prisma.workout.findFirst({
    where: { userId, status: 'in_progress' }
  });

  const weeklyVolume = computeTotalVolume(filterWorkoutsWithinDays(completedWorkouts, 7));
  const streakDays = computeStreakDays(completedWorkouts.map((w) => w.startedAt));
  const lastWorkout = completedWorkouts[0] ?? null;

  return (
    <Shell>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <Link href="/workouts/new">
          <Button>{activeWorkout ? 'Resume Workout' : 'Start Workout'}</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>This Week&apos;s Volume</CardTitle>
          </CardHeader>
          <p className="text-3xl font-bold text-brand-700">{Math.round(weeklyVolume).toLocaleString()} kg</p>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Current Streak</CardTitle>
          </CardHeader>
          <p className="text-3xl font-bold text-brand-700">{streakDays} day{streakDays === 1 ? '' : 's'}</p>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Last Workout</CardTitle>
          </CardHeader>
          {lastWorkout ? (
            <div>
              <p className="text-sm text-gray-500">{formatDate(lastWorkout.startedAt)}</p>
              <p className="text-lg font-semibold text-gray-900">
                {computeDurationMinutes(lastWorkout.startedAt, lastWorkout.finishedAt) ?? '—'} min
              </p>
            </div>
          ) : (
            <p className="text-sm text-gray-500">No workouts yet.</p>
          )}
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">Recent Workouts</h2>
        {completedWorkouts.length === 0 ? (
          <EmptyState
            title="No completed workouts yet"
            description="Start your first workout to begin tracking progress."
            action={
              <Link href="/workouts/new">
                <Button>Start Workout</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {completedWorkouts.slice(0, 5).map((workout) => (
              <Link key={workout.id} href={`/workouts/${workout.id}`}>
                <Card interactive className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{formatDate(workout.startedAt)}</p>
                    <p className="text-sm text-gray-500">{workout.workoutExercises.length} exercises</p>
                  </div>
                  <span className="text-brand-600" aria-hidden="true">
                    &rarr;
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
