/**
 * GET /api/workouts/suggestion — Feature 2: Automated Session Builder.
 *
 * Reads user preferences (workoutSplit, daysPerWeek, fitnessGoal, height, weight)
 * saved during onboarding and dynamically determines the next suggested workout session
 * based on the chosen split (UPPER_LOWER, PUSH_PULL, PPL, FULL_BODY) considering recent completed workouts.
 * Adjusts exercise selection and rep ranges according to fitnessGoal.
 * Each suggestion carries the user's most recent performance so logging inputs can pre-fill.
 *
 * Query params:
 *   size — number of exercises to suggest (1..10, default 5)
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  buildSuggestedPlan,
  classifyWorkoutPattern,
  describePlanRationale,
  suggestNextPattern,
  startOfTrainingWeek,
  DEFAULT_PLAN_SIZE,
  PATTERN_LABELS,
  type ExerciseUsageStat,
  type MovementPattern,
  type PlanCandidateExercise
} from '@/lib/planner';
import { summarizeLastPerformance } from '@/lib/history';
import type { MuscleGroup, SuggestedExercise, WorkoutSuggestionResponse } from '@/types';
import type { WorkoutSplit } from '@/types/user';

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { searchParams } = new URL(request.url);
  const size = Math.min(10, Math.max(1, Number(searchParams.get('size') ?? DEFAULT_PLAN_SIZE)));

  const weekStart = startOfTrainingWeek();

  // 1. Read user preferences saved during onboarding
  const [user, completedWorkouts, inProgressWorkout, catalog] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        workoutSplit: true,
        daysPerWeek: true,
        fitnessGoal: true,
        height: true,
        weight: true
      }
    }),
    prisma.workout.findMany({
      where: { userId, status: 'completed' },
      orderBy: { startedAt: 'desc' },
      take: 60,
      include: {
        workoutExercises: {
          include: { exercise: { select: { id: true, muscleGroup: true } } }
        }
      }
    }),
    prisma.workout.findFirst({
      where: { userId, status: 'in_progress' },
      include: { workoutExercises: { select: { exerciseId: true } } }
    }),
    prisma.exerciseCatalog.findMany({
      select: { id: true, name: true, muscleGroup: true, equipment: true, category: true, imageUrl: true }
    })
  ]);

  const workoutSplit: WorkoutSplit = user?.workoutSplit || 'PPL';
  const fitnessGoal = user?.fitnessGoal || 'hypertrophy';

  // --- Where are we in the split this week? -------------------------------
  const sessionsThisWeek = completedWorkouts
    .filter((workout) => workout.startedAt >= weekStart)
    .map((workout) => ({
      startedAt: workout.startedAt,
      pattern: classifyWorkoutPattern(
        workout.workoutExercises.map((we) => we.exercise.muscleGroup as MuscleGroup),
        workoutSplit
      )
    }));

  // Dynamically determine the next pattern based on chosen split & completed sessions
  const pattern = suggestNextPattern(sessionsThisWeek, workoutSplit);
  const patternsTrainedThisWeek = Array.from(
    new Set(sessionsThisWeek.map((s) => s.pattern).filter(Boolean))
  ) as MovementPattern[];

  // --- Familiarity signal across the user's whole history -----------------
  const usageByExercise = new Map<string, ExerciseUsageStat>();
  for (const workout of completedWorkouts) {
    for (const we of workout.workoutExercises) {
      const existing = usageByExercise.get(we.exerciseId);
      if (existing) {
        existing.timesPerformed += 1;
      } else {
        usageByExercise.set(we.exerciseId, {
          exerciseId: we.exerciseId,
          timesPerformed: 1,
          lastPerformedAt: workout.startedAt.toISOString()
        });
      }
    }
  }

  // Build suggested plan incorporating fitnessGoal and split choice
  const plan = buildSuggestedPlan({
    pattern,
    catalog: catalog as PlanCandidateExercise[],
    usage: Array.from(usageByExercise.values()),
    excludeExerciseIds: inProgressWorkout?.workoutExercises.map((we) => we.exerciseId) ?? [],
    targetCount: size,
    fitnessGoal
  });

  // --- Weight & rep memory for each suggested exercise --------------------
  const planIds = plan.map((exercise) => exercise.id);

  const historicalSets = planIds.length
    ? await prisma.set.findMany({
        where: {
          completedAt: { not: null },
          workoutExercise: { exerciseId: { in: planIds }, workout: { userId, status: 'completed' } }
        },
        select: {
          setNumber: true,
          reps: true,
          weight: true,
          unit: true,
          rpe: true,
          completedAt: true,
          workoutExercise: { select: { exerciseId: true } }
        },
        orderBy: { completedAt: 'desc' },
        take: 500
      })
    : [];

  const setsByExercise = new Map<string, typeof historicalSets>();
  for (const set of historicalSets) {
    const key = set.workoutExercise.exerciseId;
    const bucket = setsByExercise.get(key);
    if (bucket) {
      bucket.push(set);
    } else {
      setsByExercise.set(key, [set]);
    }
  }

  const exercises: SuggestedExercise[] = plan.map((exercise) => ({
    exerciseId: exercise.id,
    name: exercise.name,
    muscleGroup: exercise.muscleGroup,
    equipment: exercise.equipment,
    category: exercise.category,
    imageUrl: exercise.imageUrl,
    targetSets: exercise.targetSets,
    targetReps: exercise.targetReps,
    targetRpe: exercise.targetRpe,
    lastPerformance: summarizeLastPerformance(setsByExercise.get(exercise.id) ?? [])
  }));

  const response: WorkoutSuggestionResponse & { userPreferences?: any } = {
    pattern,
    patternLabel: PATTERN_LABELS[pattern] || 'Workout',
    rationale: describePlanRationale(pattern, sessionsThisWeek, workoutSplit),
    patternsTrainedThisWeek,
    sessionsThisWeek: sessionsThisWeek.length,
    exercises,
    userPreferences: {
      workoutSplit: user?.workoutSplit ?? null,
      daysPerWeek: user?.daysPerWeek ?? null,
      fitnessGoal: user?.fitnessGoal ?? null,
      height: user?.height ?? null,
      weight: user?.weight ?? null,
    }
  };

  return NextResponse.json(response);
}
