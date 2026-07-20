/**
 * POST /api/workouts — Start a new in-progress workout (Task 2.1).
 * GET  /api/workouts — Paginated workout history, most recent first (Task 3.1).
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { calculateVolume } from '@/lib/utils';
import { computeDurationMinutes } from '@/lib/analytics';
import type { WorkoutListResponse } from '@/types';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const existingInProgress = await prisma.workout.findFirst({
    where: { userId, status: 'in_progress' },
    include: {
      workoutExercises: {
        orderBy: { order: 'asc' },
        include: { exercise: true, sets: true }
      }
    }
  });

  if (existingInProgress) {
    return NextResponse.json(serializeWorkout(existingInProgress), { status: 200 });
  }

  const workout = await prisma.workout.create({
    data: { userId, status: 'in_progress' },
    include: {
      workoutExercises: {
        orderBy: { order: 'asc' },
        include: { exercise: true, sets: true }
      }
    }
  });

  return NextResponse.json(serializeWorkout(workout), { status: 201 });
}

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page') ?? '1'));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get('pageSize') ?? '10')));

  const where = { userId, status: 'completed' as const };

  const [workouts, total] = await Promise.all([
    prisma.workout.findMany({
      where,
      orderBy: { startedAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { workoutExercises: { include: { sets: true } } }
    }),
    prisma.workout.count({ where })
  ]);

  const response: WorkoutListResponse = {
    workouts: workouts.map((workout) => ({
      id: workout.id,
      status: workout.status,
      startedAt: workout.startedAt.toISOString(),
      finishedAt: workout.finishedAt ? workout.finishedAt.toISOString() : null,
      exerciseCount: workout.workoutExercises.length,
      totalVolume: calculateVolume(
        workout.workoutExercises.flatMap((we) => we.sets.filter((s) => s.completedAt !== null))
      ),
      durationMinutes: computeDurationMinutes(workout.startedAt, workout.finishedAt)
    })),
    total,
    page,
    pageSize
  };

  return NextResponse.json(response);
}

// ---------------------------------------------------------------------------
// Shared serializer
// ---------------------------------------------------------------------------
type WorkoutWithRelations = Awaited<ReturnType<typeof prisma.workout.findFirstOrThrow>> & {
  workoutExercises: Array<{
    id: string;
    workoutId: string;
    exerciseId: string;
    order: number;
    exercise: { id: string; name: string; description: string | null; muscleGroup: string; equipment: string; category: string | null; createdAt: Date; updatedAt: Date };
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
