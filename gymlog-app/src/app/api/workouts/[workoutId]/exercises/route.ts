/**
 * POST /api/workouts/:workoutId/exercises — Add an exercise to an active workout (Task 2.2).
 * Handles exerciseId even if it does not exist in Prisma/Database catalog by automatically creating or resolving it.
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest, { params }: { params: { workoutId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const workout = await prisma.workout.findFirst({
    where: { id: params.workoutId, userId }
  });

  if (!workout) {
    return NextResponse.json({ error: 'Workout not found.' }, { status: 404 });
  }

  if (workout.status !== 'in_progress') {
    return NextResponse.json({ error: 'Cannot add exercises to a completed workout.' }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const { exerciseId, exerciseName } = body as { exerciseId?: string; exerciseName?: string };

  if (!exerciseId && !exerciseName) {
    return NextResponse.json({ error: 'exerciseId is required.' }, { status: 400 });
  }

  let exercise = exerciseId
    ? await prisma.exerciseCatalog.findUnique({ where: { id: exerciseId } })
    : null;

  if (!exercise && exerciseName) {
    exercise = await prisma.exerciseCatalog.findUnique({ where: { name: exerciseName } });
  }

  if (!exercise) {
    const nameToUse = exerciseName || (exerciseId ? `Exercise (${exerciseId})` : 'Custom Exercise');

    const existingByName = await prisma.exerciseCatalog.findUnique({ where: { name: nameToUse } });
    if (existingByName) {
      exercise = existingByName;
    } else {
      try {
        exercise = await prisma.exerciseCatalog.create({
          data: {
            ...(exerciseId ? { id: exerciseId } : {}),
            name: nameToUse,
            muscleGroup: 'full_body',
            equipment: 'other'
          }
        });
      } catch (_err) {
        exercise = await prisma.exerciseCatalog.create({
          data: {
            name: `${nameToUse} (${Date.now()})`,
            muscleGroup: 'full_body',
            equipment: 'other'
          }
        });
      }
    }
  }

  const currentCount = await prisma.workoutExercise.count({ where: { workoutId: workout.id } });

  const workoutExercise = await prisma.workoutExercise.create({
    data: {
      workoutId: workout.id,
      exerciseId: exercise.id,
      order: currentCount
    },
    include: { exercise: true, sets: true }
  });

  return NextResponse.json(
    {
      id: workoutExercise.id,
      workoutId: workoutExercise.workoutId,
      exerciseId: workoutExercise.exerciseId,
      order: workoutExercise.order,
      exercise: {
        ...workoutExercise.exercise,
        createdAt: workoutExercise.exercise.createdAt.toISOString(),
        updatedAt: workoutExercise.exercise.updatedAt.toISOString()
      },
      sets: []
    },
    { status: 201 }
  );
}
