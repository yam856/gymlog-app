/**
 * GET /api/workouts/suggestion — Feature 2: Automated Session Builder.
 *
 * Replaces the blank-canvas start experience: infers where the user is in
 * their weekly Push/Pull/Legs split from the sessions they already completed
 * this week, then assembles a suggested exercise list ranked by familiarity
 * and balanced across the pattern's muscle groups. Each suggestion carries
 * the user's most recent performance so the logging inputs can pre-fill.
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
  PRIMARY_PATTERNS,
  type ExerciseUsageStat,
  type MovementPattern,
  type PlanCandidateExercise
} from '@/lib/planner';
import { summarizeLastPerformance } from '@/lib/history';
import type { MuscleGroup, SuggestedExercise, WorkoutSuggestionResponse } from '@/types';

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { searchParams } = new URL(request.url);
  const size = Math.min(10, Math.max(1, Number(searchParams.get('size') ?? DEFAULT_PLAN_SIZE)));

  const weekStart = startOfTrainingWeek();

  const [completedWorkouts, inProgressWorkout, catalog] = await Promise.all([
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
      select: { id: true, name: true, muscleGroup: true, equipment: true, category: true }
    })
  ]);

  // --- Where are we in the split this week? -------------------------------
  const sessionsThisWeek = completedWorkouts
    .filter((workout) => workout.startedAt >= weekStart)
    .map((workout) => ({
      startedAt: workout.startedAt,
      pattern: classifyWorkoutPattern(
        workout.workoutExercises.map((we) => we.exercise.muscleGroup as MuscleGroup)
      )
    }));

  const pattern = suggestNextPattern(sessionsThisWeek);
  const patternsTrainedThisWeek = PRIMARY_PATTERNS.filter((p) =>
    sessionsThisWeek.some((s) => s.pattern === p)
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
          // completedWorkouts is ordered desc, so the first sighting is the latest.
          lastPerformedAt: workout.startedAt.toISOString()
        });
      }
    }
  }

  const plan = buildSuggestedPlan({
    pattern,
    catalog: catalog as PlanCandidateExercise[],
    usage: Array.from(usageByExercise.values()),
    excludeExerciseIds: inProgressWorkout?.workoutExercises.map((we) => we.exerciseId) ?? [],
    targetCount: size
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
    lastPerformance: summarizeLastPerformance(setsByExercise.get(exercise.id) ?? [])
  }));

  const response: WorkoutSuggestionResponse = {
    pattern,
    patternLabel: PATTERN_LABELS[pattern],
    rationale: describePlanRationale(pattern, sessionsThisWeek),
    patternsTrainedThisWeek,
    sessionsThisWeek: sessionsThisWeek.length,
    exercises
  };

  return NextResponse.json(response);
}
