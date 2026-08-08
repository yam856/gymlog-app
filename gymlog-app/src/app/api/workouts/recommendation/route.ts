/**
 * GET /api/workouts/recommendation — Smart Workout Selection Endpoint.
 *
 * Analyzes the user's logged workout history from Prisma DB and user preferences
 * to recommend the most overdue workout template (e.g. UPPER_1 vs UPPER_2 / LOWER_1 vs LOWER_2).
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  generateWorkoutFromTemplate,
  recommendNextWorkout,
  type LoggedWorkoutHistoryItem
} from '@/lib/workoutGenerator';
import type { PlanCandidateExercise } from '@/lib/planner';
import type { MuscleGroup } from '@/types';

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const [user, catalog, completedWorkouts] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { workoutSplit: true, daysPerWeek: true, fitnessGoal: true }
    }),
    prisma.exerciseCatalog.findMany({
      select: { id: true, name: true, muscleGroup: true, equipment: true, category: true, imageUrl: true }
    }),
    prisma.workout.findMany({
      where: { userId, status: 'completed' },
      orderBy: { startedAt: 'desc' },
      take: 50,
      select: {
        id: true,
        startedAt: true,
        notes: true,
        workoutExercises: {
          select: {
            exercise: {
              select: { name: true, muscleGroup: true }
            }
          }
        }
      }
    })
  ]);

  const preferences = {
    workoutSplit: user?.workoutSplit || 'UPPER_LOWER',
    daysPerWeek: user?.daysPerWeek || 4,
    fitnessGoal: user?.fitnessGoal || 'hypertrophy'
  };

  const historyItems: LoggedWorkoutHistoryItem[] = completedWorkouts.map((w) => ({
    id: w.id,
    startedAt: w.startedAt,
    notes: w.notes,
    name: w.notes ?? undefined,
    exerciseMuscleGroups: w.workoutExercises.map((we) => we.exercise.muscleGroup as MuscleGroup)
  }));

  const recommendation = recommendNextWorkout({
    preferences,
    recentWorkouts: historyItems
  });

  const recommendedWorkout = generateWorkoutFromTemplate({
    templateKey: recommendation.recommendedTemplate.key,
    catalog: catalog as PlanCandidateExercise[],
    fitnessGoal: preferences.fitnessGoal
  });

  return NextResponse.json({
    recommendedTemplateKey: recommendation.recommendedTemplate.key,
    recommendedTemplate: recommendation.recommendedTemplate,
    rationale: recommendation.rationale,
    availableTemplates: recommendation.availableTemplates,
    lastPerformedMap: recommendation.lastPerformedMap,
    recommendedWorkout,
    preferences
  });
}
