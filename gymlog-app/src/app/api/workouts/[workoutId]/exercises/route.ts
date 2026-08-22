/**
 * POST /api/workouts/:workoutId/exercises — Add an exercise to an active workout.
 * Resolves exercise catalog entries by id, name, or normalized name (case-insensitive/slugs),
 * or creates a custom catalog entry if needed.
 * Automatically pre-fills sets with the user's latest logged performance for that specific exercise.
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { summarizeLastPerformance } from '@/lib/history';
import type { EquipmentType, MuscleGroup } from '@/types';

function normalizeString(str: string): string {
  return str.trim().toLowerCase().replace(/[\s\-_]+/g, '');
}

export async function POST(request: NextRequest, { params }: { params: { workoutId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const workout = await prisma.workout.findFirst({
    where: { id: params.workoutId, userId }
  });

  if (!workout) {
    return NextResponse.json({ error: 'Workout not found.' }, { status: 404 });
  }

  if (workout.status !== 'in_progress') {
    return NextResponse.json({ error: 'Cannot add exercises to a completed workout.' }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const { exerciseId, exerciseName } = body as { exerciseId?: string; exerciseName?: string };

  if (!exerciseId && !exerciseName) {
    return NextResponse.json({ error: 'exerciseId or exerciseName is required.' }, { status: 400 });
  }

  let exercise = null;

  // 1. Exact ID lookup
  if (exerciseId) {
    exercise = await prisma.exerciseCatalog.findUnique({ where: { id: exerciseId } });
  }

  // 2. Exact name lookup
  if (!exercise && exerciseName) {
    exercise = await prisma.exerciseCatalog.findUnique({ where: { name: exerciseName.trim() } });
  }

  // 3. Exact name lookup using exerciseId (if exerciseId was passed as an exercise name)
  if (!exercise && exerciseId) {
    exercise = await prisma.exerciseCatalog.findUnique({ where: { name: exerciseId.trim() } });
  }

  // 4. Case-insensitive name lookup with exerciseName
  if (!exercise && exerciseName) {
    exercise = await prisma.exerciseCatalog.findFirst({
      where: { name: { equals: exerciseName.trim(), mode: 'insensitive' } }
    });
  }

  // 5. Case-insensitive name lookup with exerciseId
  if (!exercise && exerciseId) {
    exercise = await prisma.exerciseCatalog.findFirst({
      where: { name: { equals: exerciseId.trim(), mode: 'insensitive' } }
    });
  }

  // 6. Normalized fuzzy lookup against all catalog exercises (handling slugs, hyphens, spaces)
  if (!exercise) {
    const searchTarget = normalizeString(exerciseName || exerciseId || '');
    if (searchTarget) {
      const allCatalog = await prisma.exerciseCatalog.findMany();
      exercise = allCatalog.find((cat) => normalizeString(cat.name) === searchTarget) || null;
    }
  }

  // 7. Auto-create new catalog exercise if still not found
  if (!exercise) {
    const rawName = exerciseName || (exerciseId ? exerciseId.replace(/[\-_]+/g, ' ') : 'Custom Exercise');

    const nameToUse =
      rawName
        .trim()
        .split(' ')
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ') || 'Custom Exercise';

    let muscleGroup: MuscleGroup = 'full_body';
    let equipment: EquipmentType = 'other';

    const lower = nameToUse.toLowerCase();
    if (lower.includes('bench press') || lower.includes('fly') || lower.includes('push-up') || lower.includes('chest')) {
      muscleGroup = 'chest';
    } else if (lower.includes('row') || lower.includes('pulldown') || lower.includes('pull-up') || lower.includes('deadlift')) {
      muscleGroup = 'back';
    } else if (lower.includes('press') && (lower.includes('overhead') || lower.includes('shoulder'))) {
      muscleGroup = 'shoulders';
    } else if (lower.includes('curl')) {
      muscleGroup = lower.includes('leg') ? 'legs' : 'biceps';
    } else if (lower.includes('triceps') || lower.includes('pushdown') || lower.includes('skull')) {
      muscleGroup = 'triceps';
    } else if (lower.includes('squat') || lower.includes('lunge') || lower.includes('leg')) {
      muscleGroup = 'legs';
    }

    if (lower.includes('dumbbell')) equipment = 'dumbbell';
    else if (lower.includes('barbell')) equipment = 'barbell';
    else if (lower.includes('cable')) equipment = 'cable';
    else if (lower.includes('machine')) equipment = 'machine';

    try {
      exercise = await prisma.exerciseCatalog.create({
        data: {
          name: nameToUse,
          muscleGroup,
          equipment
        }
      });
    } catch (_err) {
      const existing = await prisma.exerciseCatalog.findFirst({
        where: { name: { equals: nameToUse, mode: 'insensitive' } }
      });
      if (existing) {
        exercise = existing;
      } else {
        exercise = await prisma.exerciseCatalog.create({
          data: {
            name: `${nameToUse} (${Date.now()})`,
            muscleGroup,
            equipment
          }
        });
      }
    }
  }

  const currentCount = await prisma.workoutExercise.count({ where: { workoutId: workout.id } });

  // Query user's latest logged performance for pre-filling weight, reps, RPE
  const previousSets = await prisma.set.findMany({
    where: {
      completedAt: { not: null },
      workoutExercise: { exerciseId: exercise.id, workout: { userId, status: 'completed' } }
    },
    select: { setNumber: true, reps: true, weight: true, unit: true, rpe: true, completedAt: true },
    orderBy: { completedAt: 'desc' },
    take: 100
  });

  const lastPerf = summarizeLastPerformance(previousSets);

  let initialSetsData = [];
  if (lastPerf && lastPerf.sets.length > 0) {
    initialSetsData = lastPerf.sets.map((s, index) => ({
      setNumber: index + 1,
      reps: s.reps,
      weight: s.weight,
      unit: s.unit,
      rpe: s.rpe,
      completedAt: null
    }));
  } else {
    initialSetsData = [
      {
        setNumber: 1,
        reps: 10,
        weight: 0,
        unit: 'kg' as const,
        rpe: null,
        completedAt: null
      }
    ];
  }

  const workoutExercise = await prisma.workoutExercise.create({
    data: {
      workoutId: workout.id,
      exerciseId: exercise.id,
      order: currentCount,
      sets: {
        create: initialSetsData
      }
    },
    include: { exercise: true, sets: { orderBy: { setNumber: 'asc' } } }
  });

  return NextResponse.json(
    {
      id: workoutExercise.id,
      workoutId: workoutExercise.workoutId,
      exerciseId: workoutExercise.exerciseId,
      order: workoutExercise.order,
      exercise: {
        ...workoutExercise.exercise,
        createdAt: workoutExercise.exercise.createdAt.toISOString(),
        updatedAt: workoutExercise.exercise.updatedAt.toISOString()
      },
      sets: workoutExercise.sets.map((s) => ({
        ...s,
        completedAt: s.completedAt ? s.completedAt.toISOString() : null,
        createdAt: s.createdAt.toISOString(),
        updatedAt: s.updatedAt.toISOString()
      }))
    },
    { status: 201 }
  );
}
