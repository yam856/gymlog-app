/**
 * GET   /api/workouts/:workoutId — Fetch a single workout (draft restore, Task 2.4; detail view, Task 3.2).
 * PATCH /api/workouts/:workoutId — Update status/notes. Used for "Finish Workout" (Task 2.6).
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { serializeWorkout } from '@/lib/serializers';

async function getOwnedWorkout(workoutId: string, userId: string) {
  return prisma.workout.findFirst({
    where: { id: workoutId, userId },
    include: {
      workoutExercises: {
        orderBy: { order: 'asc' },
        include: { exercise: true, sets: { orderBy: { setNumber: 'asc' } } }
      }
    }
  });
}

export async function GET(request: NextRequest, { params }: { params: { workoutId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const workout = await getOwnedWorkout(params.workoutId, userId);

  if (!workout) {
    return NextResponse.json({ error: 'Workout not found.' }, { status: 404 });
  }

  return NextResponse.json(serializeWorkout(workout));
}

export async function PATCH(request: NextRequest, { params }: { params: { workoutId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const existing = await getOwnedWorkout(params.workoutId, userId);

  if (!existing) {
    return NextResponse.json({ error: 'Workout not found.' }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const { status, notes } = body as { status?: 'in_progress' | 'completed'; notes?: string };

  const updated = await prisma.workout.update({
    where: { id: existing.id },
    data: {
      ...(status ? { status, finishedAt: status === 'completed' ? new Date() : null } : {}),
      ...(notes !== undefined ? { notes } : {})
    },
    include: {
      workoutExercises: {
        orderBy: { order: 'asc' },
        include: { exercise: true, sets: { orderBy: { setNumber: 'asc' } } }
      }
    }
  });

  return NextResponse.json(serializeWorkout(updated));
}
