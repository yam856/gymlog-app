/**
 * Exercise Detail page (Task 1.3). Server component; renders 404 via
 * Next.js `notFound()` when the exercise id does not exist.
 */
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { computePersonalBest } from '@/lib/pr';
import { getFormGuide } from '@/lib/exerciseKnowledge';
import { Shell } from '@/components/layout';
import { Card, CardHeader, CardTitle } from '@/components/ui';
import { FormGuideSections, ExerciseImage } from '@/components/exercises';
import type { EquipmentType, MuscleGroup } from '@/types';

export const dynamic = 'force-dynamic';

export default async function ExerciseDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/login');
  }
  const userId = (session.user as { id: string }).id;

  const exercise = await prisma.exerciseCatalog.findUnique({ where: { id: params.id } });

  if (!exercise) {
    notFound();
  }

  const historicalSets = await prisma.set.findMany({
    where: {
      completedAt: { not: null },
      workoutExercise: { exerciseId: exercise.id, workout: { userId } }
    },
    select: { weight: true, unit: true, reps: true }
  });

  const personalBest = computePersonalBest(historicalSets, 'kg');

  const formGuide = getFormGuide({
    name: exercise.name,
    muscleGroup: exercise.muscleGroup as MuscleGroup,
    equipment: exercise.equipment as EquipmentType,
    category: exercise.category
  });

  return (
    <Shell>
      <div className="flex flex-col md:flex-row items-start gap-6 mb-6">
        <div className="w-full md:w-80 h-64 md:h-72 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center overflow-hidden shrink-0 shadow-md">
          <ExerciseImage
            imageUrl={exercise.imageUrl}
            muscleGroup={exercise.muscleGroup}
            alt={exercise.name}
            className="w-full h-full flex items-center justify-center bg-slate-900 text-brand-400"
            imageClassName="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 w-full">
          <h1 className="mb-1 text-3xl font-bold text-gray-900">{exercise.name}</h1>
          <p className="mb-4 text-sm capitalize text-gray-500">
            {exercise.muscleGroup.replace('_', ' ')} &middot; {exercise.equipment} &middot; {exercise.category ?? 'general'}
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <p className="text-sm text-gray-600">{exercise.description ?? 'No description available.'}</p>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Personal Best</CardTitle>
              </CardHeader>
              {personalBest ? (
                <p className="text-2xl font-bold text-brand-700">
                  {Math.round(personalBest.maxWeight)} kg &times; {personalBest.maxReps} reps
                </p>
              ) : (
                <p className="text-sm text-gray-500">No history yet — log this exercise to set your first PR.</p>
              )}
            </Card>
          </div>
        </div>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Form &amp; Technique</CardTitle>
        </CardHeader>
        <FormGuideSections guide={formGuide} />
      </Card>
    </Shell>
  );
}
