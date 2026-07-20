/**
 * GET /api/exercises/:id
 * Phase 1.4 — Exercise detail endpoint. Includes a personal-best placeholder
 * computed from the current user's historical sets for this exercise.
 * Returns 404 for an invalid/unknown id (Task 1.3 acceptance criterion).
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { computePersonalBest } from '@/lib/pr';
import type { ExerciseDetailResponse } from '@/types';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const exercise = await prisma.exerciseCatalog.findUnique({ where: { id: params.id } });

  if (!exercise) {
    return NextResponse.json({ error: 'Exercise not found.' }, { status: 404 });
  }

  const userId = (session.user as { id: string }).id;

  const historicalSets = await prisma.set.findMany({
    where: {
      completedAt: { not: null },
      workoutExercise: {
        exerciseId: exercise.id,
        workout: { userId }
      }
    },
    select: { weight: true, unit: true, reps: true }
  });

  const best = computePersonalBest(historicalSets, 'kg');

  const response: ExerciseDetailResponse = {
    exercise: {
      ...exercise,
      createdAt: exercise.createdAt.toISOString(),
      updatedAt: exercise.updatedAt.toISOString()
    },
    personalBest: best
      ? { maxWeight: best.maxWeight, maxReps: best.maxReps, unit: 'kg' }
      : null
  };

  return NextResponse.json(response);
}
