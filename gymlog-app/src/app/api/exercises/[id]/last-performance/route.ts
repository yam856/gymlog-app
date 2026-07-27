/**
 * GET /api/exercises/:id/last-performance — Feature 2: Weight & Rep Memory.
 *
 * Returns the sets the user logged the last time they performed this
 * exercise, so the active-workout inputs can pre-fill instead of starting
 * empty. Scoped to the signed-in user's completed sessions only.
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { summarizeLastPerformance } from '@/lib/history';
import type { LastPerformanceResponse } from '@/types';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const sets = await prisma.set.findMany({
    where: {
      completedAt: { not: null },
      workoutExercise: { exerciseId: params.id, workout: { userId, status: 'completed' } }
    },
    select: { setNumber: true, reps: true, weight: true, unit: true, rpe: true, completedAt: true },
    orderBy: { completedAt: 'desc' },
    take: 100
  });

  const response: LastPerformanceResponse = {
    exerciseId: params.id,
    lastPerformance: summarizeLastPerformance(sets)
  };

  return NextResponse.json(response);
}
