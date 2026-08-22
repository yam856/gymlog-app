/**
 * Workout Detail page (Task 3.2) - read-only summary of a past session.
 * Server component; renders 404 for unknown/unowned workout ids.
 */
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { Shell } from '@/components/layout';
import { Card, CardHeader, CardTitle } from '@/components/ui';
import { ExerciseInfoButton } from '@/components/exercises';
import { formatDate, calculateVolume } from '@/lib/utils';
import { computeDurationMinutes } from '@/lib/analytics';
import type { EquipmentType, MuscleGroup } from '@/types';

export const dynamic = 'force-dynamic';

export default async function WorkoutDetailPage({ params }: { params: { workoutId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/login');
  }
  const userId = (session.user as { id: string }).id;

  const workout = await prisma.workout.findFirst({
    where: { id: params.workoutId, userId },
    include: {
      workoutExercises: {
        orderBy: { order: 'asc' },
        include: { exercise: true, sets: { orderBy: { setNumber: 'asc' } } }
      }
    }
  });

  if (!workout) {
    notFound();
  }

  const totalVolume = calculateVolume(
    workout.workoutExercises.flatMap((we) => we.sets.filter((s) => s.completedAt !== null))
  );
  const durationMinutes = computeDurationMinutes(workout.startedAt, workout.finishedAt);

  return (
    <Shell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{formatDate(workout.startedAt)}</h1>
        <p className="text-sm text-gray-500">
          {workout.workoutExercises.length} exercises &middot; {Math.round(totalVolume)} kg total volume
          {durationMinutes !== null && ` \u00b7 ${durationMinutes} min`}
        </p>
      </div>

      <div className="space-y-4">
        {workout.workoutExercises.map((we) => (
          <Card key={we.id}>
            <CardHeader>
              <CardTitle>{we.exercise.name}</CardTitle>
              <ExerciseInfoButton
                name={we.exercise.name}
                meta={{
                  muscleGroup: we.exercise.muscleGroup as MuscleGroup,
                  equipment: we.exercise.equipment as EquipmentType,
                  category: we.exercise.category,
                  description: we.exercise.description
                }}
              />
            </CardHeader>
            <div className="space-y-1">
              {we.sets.map((set) => (
                <div key={set.id} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Set {set.setNumber}</span>
                  <span className="font-medium text-gray-900">
                    {set.reps} reps &times; {set.weight} {set.unit}
                    {set.rpe ? ` @ RPE ${set.rpe}` : ''}
                    {set.isPersonalRecord && <span className="ml-2 text-amber-600">PR</span>}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </Shell>
  );
}
