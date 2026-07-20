/**
 * POST /api/workouts/exercises/:workoutExerciseId/sets
 * Logs a single set (Task 2.3), saved incrementally rather than only on
 * final workout submit. Also performs PR detection (Task 3.4).
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { validateSetInput } from '@/lib/validation';
import { isPersonalRecord } from '@/lib/pr';

export async function POST(
  request: NextRequest,
  { params }: { params: { workoutExerciseId: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const workoutExercise = await prisma.workoutExercise.findFirst({
    where: { id: params.workoutExerciseId, workout: { userId } },
    include: { workout: true }
  });

  if (!workoutExercise) {
    return NextResponse.json({ error: 'Workout exercise not found.' }, { status: 404 });
  }

  if (workoutExercise.workout.status !== 'in_progress') {
    return NextResponse.json({ error: 'Cannot log sets on a completed workout.' }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const { reps, weight, unit, rpe } = body as {
    reps?: number;
    weight?: number;
    unit?: 'kg' | 'lb';
    rpe?: number | null;
  };

  const validation = validateSetInput({
    reps: reps ?? '',
    weight: weight ?? '',
    unit: unit ?? 'kg',
    rpe: rpe ?? null
  });

  if (!validation.valid) {
    return NextResponse.json(
      { error: Object.values(validation.errors)[0], errors: validation.errors },
      { status: 400 }
    );
  }

  const priorSets = await prisma.set.findMany({
    where: {
      completedAt: { not: null },
      workoutExercise: { exerciseId: workoutExercise.exerciseId, workout: { userId } }
    },
    select: { weight: true, unit: true, reps: true }
  });

  const isPR = isPersonalRecord({ weight: weight!, unit: unit!, reps: reps! }, priorSets);

  const setNumber = (await prisma.set.count({ where: { workoutExerciseId: workoutExercise.id } })) + 1;

  const set = await prisma.set.create({
    data: {
      workoutExerciseId: workoutExercise.id,
      setNumber,
      reps: reps!,
      weight: weight!,
      unit: unit!,
      rpe: rpe ?? null,
      isPersonalRecord: isPR,
      completedAt: new Date()
    }
  });

  return NextResponse.json(
    { ...set, completedAt: set.completedAt?.toISOString() ?? null },
    { status: 201 }
  );
}
