/**
 * Feature 4 — Statistically sound progress analytics.
 *
 * Problem this replaces: a single "total volume" line (Σ weight × reps) is
 * dominated by heavy lower-body work. A leg day and an arm day are not
 * comparable quantities, so summing them produces a graph whose slope tracks
 * *which split day fell in the window*, not whether the user got stronger.
 *
 * Three models, each avoiding that distortion in a different way:
 *   1. Estimated 1RM (e1RM) per exercise — a load metric, independent of how
 *      much total work was done, so it is comparable across sessions.
 *   2. Relative progression — every muscle group is indexed to its own
 *      baseline (=100), so a 5% gain in biceps and a 5% gain in legs plot as
 *      the same rise regardless of absolute kilograms.
 *   3. Categorical segmentation — volume split by movement pattern, so
 *      push/pull/legs are never added together in the first place.
 *
 * Pure functions over plain data: no Prisma imports, fully unit tested.
 */
import type { MuscleGroup, WeightUnit } from '@/types';
import { convertWeight } from './utils';
import { patternForMuscleGroup, startOfTrainingWeek, PRIMARY_PATTERNS, type MovementPattern } from './planner';

// ---------------------------------------------------------------------------
// Input shape
// ---------------------------------------------------------------------------

/** A completed set enriched with the exercise/muscle-group context it belongs to. */
export interface AnalyticsSet {
  completedAt: Date | string | null;
  reps: number;
  weight: number;
  unit: WeightUnit;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  category?: string | null;
}

function dayKey(date: Date | string): string {
  return new Date(date).toISOString().slice(0, 10);
}

function weekKey(date: Date | string): string {
  return startOfTrainingWeek(date).toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Model 1 — Estimated 1RM (e1RM)
// ---------------------------------------------------------------------------

/**
 * Above this rep count the Epley formula's error grows fast (it is fitted to
 * low-rep maximal efforts), so higher-rep sets are excluded from e1RM rather
 * than silently inflating the estimate.
 */
export const E1RM_MAX_REPS = 12;

/**
 * Epley estimated one-rep max: `w × (1 + reps / 30)`.
 * Returns null for inputs the formula cannot model (non-positive load,
 * reps outside 1..E1RM_MAX_REPS).
 */
export function estimateOneRepMax(weightKg: number, reps: number): number | null {
  if (!Number.isFinite(weightKg) || weightKg <= 0) return null;
  if (!Number.isInteger(reps) || reps < 1 || reps > E1RM_MAX_REPS) return null;
  return weightKg * (1 + reps / 30);
}

export interface E1rmPoint {
  /** Calendar day of the session (YYYY-MM-DD). */
  date: string;
  /** Best e1RM achieved that day, in kg. */
  e1rmKg: number;
  /** The set that produced it. */
  bestSetWeightKg: number;
  bestSetReps: number;
}

export interface E1rmSeries {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  pattern: MovementPattern;
  /** "compound" | "isolation" | null — drives anchor-lift selection. */
  category: string | null;
  points: E1rmPoint[];
  /** Most recent daily best. */
  currentE1rmKg: number;
  /** First recorded daily best — the baseline for this trajectory. */
  baselineE1rmKg: number;
  /** All-time best daily e1RM. */
  peakE1rmKg: number;
  /** Percentage change from baseline to current. */
  changePercent: number;
  /** Number of distinct sessions contributing to the series. */
  sessionCount: number;
  /** Sets skipped because their rep count is outside the e1RM-valid range. */
  excludedSetCount: number;
}

/**
 * Build one e1RM trajectory per exercise. Within a day we keep only the best
 * e1RM, so extra warm-up or back-off sets do not drag the line down.
 */
export function computeE1rmSeries(sets: AnalyticsSet[]): E1rmSeries[] {
  interface Accumulator {
    exerciseId: string;
    exerciseName: string;
    muscleGroup: MuscleGroup;
    category: string | null;
    byDay: Map<string, E1rmPoint>;
    excludedSetCount: number;
  }

  const byExercise = new Map<string, Accumulator>();

  for (const set of sets) {
    if (!set.completedAt) continue;

    let accumulator = byExercise.get(set.exerciseId);
    if (!accumulator) {
      accumulator = {
        exerciseId: set.exerciseId,
        exerciseName: set.exerciseName,
        muscleGroup: set.muscleGroup,
        category: set.category ?? null,
        byDay: new Map(),
        excludedSetCount: 0
      };
      byExercise.set(set.exerciseId, accumulator);
    }

    const weightKg = convertWeight(set.weight, set.unit, 'kg');
    const e1rmKg = estimateOneRepMax(weightKg, set.reps);

    if (e1rmKg === null) {
      accumulator.excludedSetCount += 1;
      continue;
    }

    const date = dayKey(set.completedAt);
    const existing = accumulator.byDay.get(date);
    if (!existing || e1rmKg > existing.e1rmKg) {
      accumulator.byDay.set(date, {
        date,
        e1rmKg,
        bestSetWeightKg: weightKg,
        bestSetReps: set.reps
      });
    }
  }

  const series: E1rmSeries[] = [];

  for (const accumulator of byExercise.values()) {
    const points = Array.from(accumulator.byDay.values()).sort((a, b) => a.date.localeCompare(b.date));
    if (points.length === 0) continue;

    const baselineE1rmKg = points[0]!.e1rmKg;
    const currentE1rmKg = points[points.length - 1]!.e1rmKg;
    const peakE1rmKg = points.reduce((best, point) => Math.max(best, point.e1rmKg), 0);

    series.push({
      exerciseId: accumulator.exerciseId,
      exerciseName: accumulator.exerciseName,
      muscleGroup: accumulator.muscleGroup,
      pattern: patternForMuscleGroup(accumulator.muscleGroup),
      category: accumulator.category,
      points,
      currentE1rmKg,
      baselineE1rmKg,
      peakE1rmKg,
      changePercent: baselineE1rmKg > 0 ? ((currentE1rmKg - baselineE1rmKg) / baselineE1rmKg) * 100 : 0,
      sessionCount: points.length,
      excludedSetCount: accumulator.excludedSetCount
    });
  }

  return series;
}

/**
 * Pick the "anchor" lifts worth plotting individually: the compounds the user
 * trains most often. A trajectory built from a single session is noise, so
 * `minSessions` filters those out; compounds rank above isolation work because
 * their e1RM is what actually tracks whole-body strength.
 */
export function selectAnchorLifts(
  series: E1rmSeries[],
  options: { limit?: number; minSessions?: number } = {}
): E1rmSeries[] {
  const { limit = 6, minSessions = 2 } = options;

  const compoundRank = (entry: E1rmSeries) => (entry.category === 'compound' ? 1 : 0);

  return series
    .filter((entry) => entry.sessionCount >= minSessions)
    .slice()
    .sort(
      (a, b) =>
        compoundRank(b) - compoundRank(a) ||
        b.sessionCount - a.sessionCount ||
        b.peakE1rmKg - a.peakE1rmKg ||
        a.exerciseName.localeCompare(b.exerciseName)
    )
    .slice(0, limit);
}

// ---------------------------------------------------------------------------
// Model 2 — Relative progression per muscle group
// ---------------------------------------------------------------------------

export interface RelativeProgressionPoint {
  /** Monday of the training week (YYYY-MM-DD). */
  weekStart: string;
  volumeKg: number;
  /** Volume as a percentage of the baseline week (baseline = 100). */
  volumeIndex: number;
  /** Best e1RM seen in the week, or null if no e1RM-valid set was logged. */
  bestE1rmKg: number | null;
  /** Best e1RM as a percentage of the baseline week's best (baseline = 100). */
  strengthIndex: number | null;
}

export interface MuscleGroupProgression {
  muscleGroup: MuscleGroup;
  pattern: MovementPattern;
  /** First week with data — the reference the indices are relative to. */
  baselineWeekStart: string;
  baselineVolumeKg: number;
  baselineE1rmKg: number | null;
  points: RelativeProgressionPoint[];
  /** Latest week's indices, for at-a-glance summaries. */
  latestVolumeIndex: number;
  latestStrengthIndex: number | null;
}

/**
 * Index each muscle group's weekly work against its own first week, so groups
 * with wildly different absolute loads become directly comparable.
 *
 * `weeks`, when given, keeps only the most recent N weeks that contain data.
 */
export function computeRelativeVolumeProgression(
  sets: AnalyticsSet[],
  options: { weeks?: number } = {}
): MuscleGroupProgression[] {
  const { weeks } = options;

  interface WeekBucket {
    volumeKg: number;
    bestE1rmKg: number | null;
  }

  const byGroup = new Map<MuscleGroup, Map<string, WeekBucket>>();

  for (const set of sets) {
    if (!set.completedAt) continue;

    let groupWeeks = byGroup.get(set.muscleGroup);
    if (!groupWeeks) {
      groupWeeks = new Map();
      byGroup.set(set.muscleGroup, groupWeeks);
    }

    const week = weekKey(set.completedAt);
    const weightKg = convertWeight(set.weight, set.unit, 'kg');
    const e1rmKg = estimateOneRepMax(weightKg, set.reps);

    const bucket = groupWeeks.get(week) ?? { volumeKg: 0, bestE1rmKg: null };
    bucket.volumeKg += weightKg * set.reps;
    if (e1rmKg !== null && (bucket.bestE1rmKg === null || e1rmKg > bucket.bestE1rmKg)) {
      bucket.bestE1rmKg = e1rmKg;
    }
    groupWeeks.set(week, bucket);
  }

  const result: MuscleGroupProgression[] = [];

  for (const [muscleGroup, groupWeeks] of byGroup.entries()) {
    let orderedWeeks = Array.from(groupWeeks.entries()).sort(([a], [b]) => a.localeCompare(b));
    if (orderedWeeks.length === 0) continue;

    if (weeks !== undefined && weeks > 0 && orderedWeeks.length > weeks) {
      orderedWeeks = orderedWeeks.slice(-weeks);
    }

    const [baselineWeekStart, baselineBucket] = orderedWeeks[0]!;
    const baselineVolumeKg = baselineBucket.volumeKg;
    const baselineE1rmKg = baselineBucket.bestE1rmKg;

    const points: RelativeProgressionPoint[] = orderedWeeks.map(([weekStart, bucket]) => ({
      weekStart,
      volumeKg: bucket.volumeKg,
      volumeIndex: baselineVolumeKg > 0 ? (bucket.volumeKg / baselineVolumeKg) * 100 : 100,
      bestE1rmKg: bucket.bestE1rmKg,
      strengthIndex:
        bucket.bestE1rmKg !== null && baselineE1rmKg !== null && baselineE1rmKg > 0
          ? (bucket.bestE1rmKg / baselineE1rmKg) * 100
          : null
    }));

    const latest = points[points.length - 1]!;

    result.push({
      muscleGroup,
      pattern: patternForMuscleGroup(muscleGroup),
      baselineWeekStart,
      baselineVolumeKg,
      baselineE1rmKg,
      points,
      latestVolumeIndex: latest.volumeIndex,
      latestStrengthIndex: latest.strengthIndex
    });
  }

  return result.sort((a, b) => a.muscleGroup.localeCompare(b.muscleGroup));
}

// ---------------------------------------------------------------------------
// Model 3 — Categorical segmentation by movement pattern
// ---------------------------------------------------------------------------

export type PatternVolumeTotals = Record<MovementPattern, number>;

export interface PatternWeekPoint {
  weekStart: string;
  volumeKgByPattern: PatternVolumeTotals;
}

function emptyPatternTotals(): PatternVolumeTotals {
  return { push: 0, pull: 0, legs: 0, core: 0, other: 0 };
}

/** Weekly volume broken out per movement pattern — never summed together. */
export function computePatternVolumeByWeek(sets: AnalyticsSet[], options: { weeks?: number } = {}): PatternWeekPoint[] {
  const { weeks } = options;
  const byWeek = new Map<string, PatternVolumeTotals>();

  for (const set of sets) {
    if (!set.completedAt) continue;
    const week = weekKey(set.completedAt);
    const totals = byWeek.get(week) ?? emptyPatternTotals();
    const pattern = patternForMuscleGroup(set.muscleGroup);
    totals[pattern] += convertWeight(set.weight, set.unit, 'kg') * set.reps;
    byWeek.set(week, totals);
  }

  let points: PatternWeekPoint[] = Array.from(byWeek.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekStart, volumeKgByPattern]) => ({ weekStart, volumeKgByPattern }));

  if (weeks !== undefined && weeks > 0 && points.length > weeks) {
    points = points.slice(-weeks);
  }

  return points;
}

export interface PatternSummary {
  pattern: MovementPattern;
  volumeKg: number;
  setCount: number;
  /** Share of total logged volume, 0-100. */
  sharePercent: number;
  /** Percentage change in volume from the first to the most recent week with data. */
  changePercent: number | null;
}

/**
 * Per-pattern totals plus a first-to-latest week change, so "am I progressing
 * on Push?" can be answered without a leg day polluting the number.
 */
export function computePatternSummaries(sets: AnalyticsSet[]): PatternSummary[] {
  const totals = emptyPatternTotals();
  const setCounts = emptyPatternTotals();
  const weekly = computePatternVolumeByWeek(sets);

  for (const set of sets) {
    if (!set.completedAt) continue;
    const pattern = patternForMuscleGroup(set.muscleGroup);
    totals[pattern] += convertWeight(set.weight, set.unit, 'kg') * set.reps;
    setCounts[pattern] += 1;
  }

  const grandTotal = Object.values(totals).reduce((sum, value) => sum + value, 0);

  const patterns: MovementPattern[] = [...PRIMARY_PATTERNS, 'core', 'other'];

  return patterns.map((pattern) => {
    const weeksWithData = weekly.filter((point) => point.volumeKgByPattern[pattern] > 0);
    const first = weeksWithData[0]?.volumeKgByPattern[pattern] ?? null;
    const latest = weeksWithData[weeksWithData.length - 1]?.volumeKgByPattern[pattern] ?? null;

    return {
      pattern,
      volumeKg: totals[pattern],
      setCount: setCounts[pattern],
      sharePercent: grandTotal > 0 ? (totals[pattern] / grandTotal) * 100 : 0,
      changePercent:
        first !== null && latest !== null && first > 0 && weeksWithData.length > 1
          ? ((latest - first) / first) * 100
          : null
    };
  });
}
