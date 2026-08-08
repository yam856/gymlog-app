/**
 * GET /api/workouts/program — Multi-Program Generation Endpoint.
 *
 * Generates program templates (e.g. UPPER_1, UPPER_2, LOWER_1, LOWER_2)
 * based on user preferences or query parameter overrides.
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { generateProgramForPreferences } from '@/lib/workoutGenerator';
import type { PlanCandidateExercise } from '@/lib/planner';
import type { WorkoutSplit } from '@/types/user';

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { searchParams } = new URL(request.url);

  const overrideSplit = searchParams.get('split') as WorkoutSplit | null;
  const overrideDays = searchParams.get('daysPerWeek');
  const overrideGoal = searchParams.get('fitnessGoal');

  const [user, catalog] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { workoutSplit: true, daysPerWeek: true, fitnessGoal: true }
    }),
    prisma.exerciseCatalog.findMany({
      select: { id: true, name: true, muscleGroup: true, equipment: true, category: true, imageUrl: true }
    })
  ]);

  const preferences = {
    workoutSplit: overrideSplit || user?.workoutSplit || 'UPPER_LOWER',
    daysPerWeek: overrideDays ? Number(overrideDays) : user?.daysPerWeek || 4,
    fitnessGoal: overrideGoal || user?.fitnessGoal || 'hypertrophy'
  };

  const program = generateProgramForPreferences(
    preferences,
    catalog as PlanCandidateExercise[]
  );

  return NextResponse.json({ program });
}
