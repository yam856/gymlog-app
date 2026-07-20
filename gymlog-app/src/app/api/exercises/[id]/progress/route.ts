/**
 * GET /api/exercises/:id/progress — Historical weight/volume-over-time data
 * for a single exercise (Task 3.3), scoped to the current user's completed sets.
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { convertWeight } from '@/lib/utils';

export interface ProgressPoint {
  date: string;
  maxWeightKg: number;
  volumeKg: number;
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const sets = await prisma.set.findMany({
    where: {
      completedAt: { not: null },
      workoutExercise: { exerciseId: params.id, workout: { userId } }
    },
    select: { weight: true, unit: true, reps: true, completedAt: true },
    orderBy: { completedAt: 'asc' }
  });

  const byDate = new Map<string, { maxWeightKg: number; volumeKg: number }>();

  for (const set of sets) {
    if (!set.completedAt) continue;
    const dateKey = set.completedAt.toISOString().slice(0, 10);
    const weightKg = convertWeight(set.weight, set.unit, 'kg');
    const volumeKg = weightKg * set.reps;

    const existing = byDate.get(dateKey);
    if (!existing) {
      byDate.set(dateKey, { maxWeightKg: weightKg, volumeKg });
    } else {
      existing.maxWeightKg = Math.max(existing.maxWeightKg, weightKg);
      existing.volumeKg += volumeKg;
    }
  }

  const points: ProgressPoint[] = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, agg]) => ({ date, ...agg }));

  return NextResponse.json({ points });
}
