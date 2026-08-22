/**
 * Feature 2 — Smart session planning.
 *
 * Pure, DB-agnostic logic for the "Automated Session Builder": classifying a
 * logged session into a movement pattern, inferring where the user is in
 * their weekly split, and assembling a suggested exercise list for today.
 *
 * Kept free of Prisma imports so it is unit-testable and safely importable
 * from client components.
 */
import type { EquipmentType, MuscleGroup } from '@/types';
import type { WorkoutSplit } from '@/types/user';

// ---------------------------------------------------------------------------
// Movement patterns
// ---------------------------------------------------------------------------

export type MovementPattern =
  | 'push'
  | 'pull'
  | 'legs'
  | 'upper'
  | 'lower'
  | 'full_body'
  | 'core'
  | 'other';

/** The primary patterns for Push/Pull/Legs. */
export const PRIMARY_PATTERNS: MovementPattern[] = ['push', 'pull', 'legs'];

export const MUSCLE_GROUP_PATTERN: Record<MuscleGroup, MovementPattern> = {
  chest: 'push',
  shoulders: 'push',
  triceps: 'push',
  back: 'pull',
  biceps: 'pull',
  legs: 'legs',
  glutes: 'legs',
  core: 'core',
  cardio: 'other',
  full_body: 'other'
};

export const PATTERN_MUSCLE_GROUPS: Record<MovementPattern, MuscleGroup[]> = {
  push: ['chest', 'shoulders', 'triceps'],
  pull: ['back', 'biceps'],
  legs: ['legs', 'glutes'],
  upper: ['chest', 'back', 'shoulders', 'biceps', 'triceps'],
  lower: ['legs', 'glutes', 'core'],
  full_body: ['chest', 'back', 'legs', 'shoulders', 'glutes', 'biceps', 'triceps', 'core'],
  core: ['core'],
  other: ['cardio', 'full_body']
};

export const PATTERN_LABELS: Record<MovementPattern, string> = {
  push: 'Push',
  pull: 'Pull',
  legs: 'Legs',
  upper: 'Upper Body',
  lower: 'Lower Body',
  full_body: 'Full Body',
  core: 'Core',
  other: 'Full Body'
};

export function patternForMuscleGroup(muscleGroup: MuscleGroup): MovementPattern {
  return MUSCLE_GROUP_PATTERN[muscleGroup] ?? 'other';
}

/**
 * Classify a logged session by majority movement pattern across the muscle
 * groups it trained. Supports PPL, Upper/Lower, Push/Pull, and Full Body splits.
 */
export function classifyWorkoutPattern(
  muscleGroups: MuscleGroup[],
  split?: WorkoutSplit | null
): MovementPattern | null {
  if (!muscleGroups.length) return null;

  const validGroups = muscleGroups.filter(
    (g) => g !== 'cardio'
  );

  if (validGroups.length === 0) return null;

  const upperGroups = ['chest', 'back', 'shoulders', 'biceps', 'triceps'];
  const lowerGroups = ['legs', 'glutes'];
  const pushGroups = ['chest', 'shoulders', 'triceps'];
  const pullGroups = ['back', 'biceps'];

  let upperCount = 0;
  let lowerCount = 0;
  let pushCount = 0;
  let pullCount = 0;

  for (const group of validGroups) {
    if (upperGroups.includes(group)) upperCount++;
    if (lowerGroups.includes(group)) lowerCount++;
    if (pushGroups.includes(group)) pushCount++;
    if (pullGroups.includes(group)) pullCount++;
  }

  if (split === 'UPPER_LOWER') {
    if (upperCount >= lowerCount && upperCount > 0) return 'upper';
    if (lowerCount > upperCount) return 'lower';
  }

  if (split === 'PUSH_PULL') {
    if (pushCount >= pullCount && pushCount > 0) return 'push';
    if (pullCount > pushCount) return 'pull';
  }

  if (split === 'FULL_BODY') {
    return 'full_body';
  }

  // Default / PPL classification
  if (lowerCount > upperCount && lowerCount > 0) return 'legs';
  if (pushCount > pullCount && pushCount > 0) return 'push';
  if (pullCount > pushCount && pullCount > 0) return 'pull';
  if (pushCount > 0) return 'push';
  if (upperCount > 0) return 'push';

  return null;
}

// ---------------------------------------------------------------------------
// Weekly split position
// ---------------------------------------------------------------------------

/** Start of the training week (Monday 00:00 local time) containing `date`. */
export function startOfTrainingWeek(date: Date | string = new Date()): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  const daysSinceMonday = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - daysSinceMonday);
  return result;
}

export interface SessionPatternRecord {
  startedAt: Date | string;
  pattern: MovementPattern | null;
}

/**
 * Decide which movement pattern today's session should train based on user's split preference
 * and recent completed sessions.
 */
export function suggestNextPattern(
  sessionsThisWeek: SessionPatternRecord[],
  split: WorkoutSplit = 'PPL'
): MovementPattern {
  const ordered = [...sessionsThisWeek].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );

  if (split === 'UPPER_LOWER') {
    const lastUpperLower = ordered.find(
      (s) => s.pattern === 'upper' || s.pattern === 'lower' || s.pattern === 'push' || s.pattern === 'pull' || s.pattern === 'legs'
    );
    if (!lastUpperLower || !lastUpperLower.pattern) return 'upper';
    if (lastUpperLower.pattern === 'upper' || lastUpperLower.pattern === 'push' || lastUpperLower.pattern === 'pull') {
      return 'lower';
    }
    return 'upper';
  }

  if (split === 'PUSH_PULL') {
    const lastPushPull = ordered.find(
      (s) => s.pattern === 'push' || s.pattern === 'pull' || s.pattern === 'upper' || s.pattern === 'lower' || s.pattern === 'legs'
    );
    if (!lastPushPull || !lastPushPull.pattern) return 'push';
    if (lastPushPull.pattern === 'push' || lastPushPull.pattern === 'upper') {
      return 'pull';
    }
    return 'push';
  }

  if (split === 'FULL_BODY') {
    return 'full_body';
  }

  // PPL split
  const pplRotation: MovementPattern[] = ['push', 'pull', 'legs'];
  const mostRecent = ordered.find(
    (s) => s.pattern !== null && pplRotation.includes(s.pattern)
  )?.pattern ?? null;

  const trained = new Set(
    ordered.map((s) => s.pattern).filter(Boolean) as MovementPattern[]
  );

  const startIndex = mostRecent
    ? (pplRotation.indexOf(mostRecent) + 1) % pplRotation.length
    : 0;

  for (let offset = 0; offset < pplRotation.length; offset += 1) {
    const candidate = pplRotation[(startIndex + offset) % pplRotation.length]!;
    if (!trained.has(candidate)) return candidate;
  }

  return pplRotation[startIndex]!;
}

/** Human-readable justification shown next to the generated plan. */
export function describePlanRationale(
  pattern: MovementPattern,
  sessionsThisWeek: SessionPatternRecord[],
  split: WorkoutSplit = 'PPL'
): string {
  const label = PATTERN_LABELS[pattern] || 'Workout';

  if (sessionsThisWeek.length === 0) {
    return `First session of the week — starting your ${split.replace('_', ' ')} routine with ${label}.`;
  }

  const lastSession = [...sessionsThisWeek].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  )[0];

  const lastLabel = lastSession?.pattern ? PATTERN_LABELS[lastSession.pattern] : null;

  if (lastLabel) {
    return `Your last completed workout was ${lastLabel}. Based on your ${split.replace('_', ' ')} split, ${label} is recommended next.`;
  }

  return `Next scheduled workout in your ${split.replace('_', ' ')} split is ${label}.`;
}

// ---------------------------------------------------------------------------
// Plan assembly & Goal adjustment
// ---------------------------------------------------------------------------

export interface PlanCandidateExercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  category: string | null;
  imageUrl?: string | null;
  station?: string | null;
  targetSets?: number;
  targetReps?: string;
  targetRpe?: number;
}

export function getStationForExercise(exercise: {
  equipment: EquipmentType | string;
  name?: string;
  station?: string | null;
}): string {
  if (exercise.station) return exercise.station;

  const eq = (exercise.equipment || '').toLowerCase();
  const name = (exercise.name || '').toLowerCase();

  if (eq === 'cable' || name.includes('cable') || name.includes('lat pulldown')) return 'cable';
  if (eq === 'dumbbell' || eq === 'dumbbells' || name.includes('dumbbell') || name.includes('db ')) return 'dumbbells';
  if (eq === 'barbell' || name.includes('barbell') || name.includes('bench press')) return 'barbell';
  if (eq === 'bodyweight' || name.includes('pull-up') || name.includes('dip') || name.includes('push-up')) return 'bench_bodyweight';
  if (eq === 'machine' || name.includes('leg press') || name.includes('leg extension') || name.includes('leg curl')) return 'machine';

  return 'dumbbells';
}

export interface ExerciseUsageStat {
  exerciseId: string;
  timesPerformed: number;
  lastPerformedAt: string | null;
}

export const DEFAULT_PLAN_SIZE = 5;

/**
 * Goal parameters for exercise sets/reps based on fitness goal.
 */
export function getGoalParametersForExercise(
  fitnessGoal?: string | null,
  category?: string | null
): { targetSets: number; targetReps: string; targetRpe: number } {
  const goal = (fitnessGoal || '').toLowerCase();
  const isCompound = category === 'compound';

  if (goal.includes('strength')) {
    return {
      targetSets: isCompound ? 4 : 3,
      targetReps: isCompound ? '4-6' : '6-8',
      targetRpe: isCompound ? 8.5 : 8.0,
    };
  }

  if (goal.includes('endurance') || goal.includes('fat loss') || goal.includes('toning')) {
    return {
      targetSets: 3,
      targetReps: isCompound ? '12-15' : '15-20',
      targetRpe: 7.5,
    };
  }

  // Default: Hypertrophy / Muscle Building
  return {
    targetSets: isCompound ? 4 : 3,
    targetReps: isCompound ? '8-10' : '10-12',
    targetRpe: 8.0,
  };
}

/**
 * Score a candidate for inclusion in today's plan.
 */
function scoreCandidate(
  exercise: PlanCandidateExercise,
  usage: Map<string, ExerciseUsageStat>,
  now: Date,
  fitnessGoal?: string | null
): number {
  const stat = usage.get(exercise.id);
  let score = 0;

  if (stat) {
    score += 40 + Math.min(stat.timesPerformed, 20) * 3;

    if (stat.lastPerformedAt) {
      const daysAgo = (now.getTime() - new Date(stat.lastPerformedAt).getTime()) / 86_400_000;
      if (daysAgo < 2) score -= 30;
    }
  }

  const goal = (fitnessGoal || '').toLowerCase();
  if (exercise.category === 'compound') {
    if (goal.includes('strength')) {
      score += 25;
    } else {
      score += 15;
    }
  }

  return score;
}

/**
 * Build today's suggested exercise list for `pattern`.
 */
export function buildSuggestedPlan(options: {
  pattern: MovementPattern;
  catalog: PlanCandidateExercise[];
  usage?: ExerciseUsageStat[];
  excludeExerciseIds?: string[];
  targetCount?: number;
  fitnessGoal?: string | null;
  now?: Date;
}): PlanCandidateExercise[] {
  const {
    pattern,
    catalog,
    usage = [],
    excludeExerciseIds = [],
    targetCount = DEFAULT_PLAN_SIZE,
    fitnessGoal = null,
    now = new Date()
  } = options;

  if (targetCount <= 0) return [];

  const usageMap = new Map(usage.map((stat) => [stat.exerciseId, stat]));
  const excluded = new Set(excludeExerciseIds);
  const targetGroups = PATTERN_MUSCLE_GROUPS[pattern] ?? ['full_body'];

  const eligible = catalog
    .filter((exercise) => {
      if (pattern === 'full_body' || pattern === 'other') return !excluded.has(exercise.id);
      return targetGroups.includes(exercise.muscleGroup) && !excluded.has(exercise.id);
    })
    .map((exercise) => ({
      exercise,
      score: scoreCandidate(exercise, usageMap, now, fitnessGoal)
    }))
    .sort((a, b) => b.score - a.score || a.exercise.name.localeCompare(b.exercise.name));

  const byGroup = new Map<MuscleGroup, PlanCandidateExercise[]>();
  for (const group of targetGroups) byGroup.set(group, []);
  for (const { exercise } of eligible) {
    byGroup.get(exercise.muscleGroup)?.push(exercise);
  }

  const picked: PlanCandidateExercise[] = [];
  const pickedIds = new Set<string>();

  // Pass 1: round-robin across muscle groups for balanced coverage.
  let madeProgress = true;
  while (picked.length < targetCount && madeProgress) {
    madeProgress = false;
    for (const group of targetGroups) {
      if (picked.length >= targetCount) break;
      const next = byGroup.get(group)?.shift();
      if (!next) continue;
      picked.push(next);
      pickedIds.add(next.id);
      madeProgress = true;
    }
  }

  // Pass 2: top up from whatever is left, best score first.
  for (const { exercise } of eligible) {
    if (picked.length >= targetCount) break;
    if (pickedIds.has(exercise.id)) continue;
    picked.push(exercise);
    pickedIds.add(exercise.id);
  }

  // Annotate goal-adjusted parameters
  return picked.map((ex) => {
    const goalParams = getGoalParametersForExercise(fitnessGoal, ex.category);
    return {
      ...ex,
      targetSets: goalParams.targetSets,
      targetReps: goalParams.targetReps,
      targetRpe: goalParams.targetRpe
    };
  });
}
