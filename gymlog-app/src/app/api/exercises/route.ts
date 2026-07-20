/**
 * GET /api/exercises?search=&muscleGroup=
 * Phase 1.4 — Exercise Catalog list endpoint.
 * Returns typed JSON matching `types/exercise.ts` (ExerciseListResponse).
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import type { ExerciseListResponse, MuscleGroup } from '@/types';

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.trim() ?? '';
  const muscleGroup = searchParams.get('muscleGroup') as MuscleGroup | null;

  const where = {
    ...(search
      ? { name: { contains: search, mode: 'insensitive' as const } }
      : {}),
    ...(muscleGroup ? { muscleGroup } : {})
  };

  const [exercises, total] = await Promise.all([
    prisma.exerciseCatalog.findMany({
      where,
      orderBy: { name: 'asc' },
      take: 100
    }),
    prisma.exerciseCatalog.count({ where })
  ]);

  const response: ExerciseListResponse = {
    exercises: exercises.map((exercise) => ({
      ...exercise,
      createdAt: exercise.createdAt.toISOString(),
      updatedAt: exercise.updatedAt.toISOString()
    })),
    total
  };

  return NextResponse.json(response);
}
