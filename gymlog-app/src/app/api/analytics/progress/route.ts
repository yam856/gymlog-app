/**
 * GET /api/analytics/progress — Feature 4: statistically sound progress views.
 *
 * Returns all three models in one payload so the analytics page renders in a
 * single round trip:
 *   - anchorLifts:        per-exercise e1RM trajectories (load, not volume)
 *   - muscleGroups:       weekly volume/strength indexed to each group's own baseline
 *   - patternSummaries /
 *     patternWeeks:       volume segmented by push/pull/legs, never summed
 *
 * Query params:
 *   weeks — window for the weekly series (1..52, default 12)
 *   anchors — max anchor lifts to return (1..12, default 6)
 */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  computeE1rmSeries,
  computePatternSummaries,
  computePatternVolumeByWeek,
  computeRelativeVolumeProgression,
  selectAnchorLifts,
  type AnalyticsSet
} from '@/lib/progressAnalytics';
import type { MuscleGroup, ProgressAnalyticsResponse } from '@/types';

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { searchParams } = new URL(request.url);
  const weeks = Math.min(52, Math.max(1, Number(searchParams.get('weeks') ?? 12)));
  const anchorLimit = Math.min(12, Math.max(1, Number(searchParams.get('anchors') ?? 6)));

  const rows = await prisma.set.findMany({
    where: {
      completedAt: { not: null },
      workoutExercise: { workout: { userId, status: 'completed' } }
    },
    select: {
      reps: true,
      weight: true,
      unit: true,
      completedAt: true,
      workoutExercise: {
        select: {
          exerciseId: true,
          exercise: { select: { name: true, muscleGroup: true, category: true } }
        }
      }
    },
    orderBy: { completedAt: 'asc' }
  });

  const sets: AnalyticsSet[] = rows.map((row) => ({
    completedAt: row.completedAt,
    reps: row.reps,
    weight: row.weight,
    unit: row.unit,
    exerciseId: row.workoutExercise.exerciseId,
    exerciseName: row.workoutExercise.exercise.name,
    muscleGroup: row.workoutExercise.exercise.muscleGroup as MuscleGroup,
    category: row.workoutExercise.exercise.category
  }));

  const allSeries = computeE1rmSeries(sets);

  const response: ProgressAnalyticsResponse = {
    weeks,
    totalCompletedSets: sets.length,
    anchorLifts: selectAnchorLifts(allSeries, { limit: anchorLimit }),
    trackedExerciseCount: allSeries.length,
    muscleGroups: computeRelativeVolumeProgression(sets, { weeks }),
    patternSummaries: computePatternSummaries(sets),
    patternWeeks: computePatternVolumeByWeek(sets, { weeks })
  };

  return NextResponse.json(response);
}
