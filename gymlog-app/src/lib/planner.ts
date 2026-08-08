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

// ---------------------------------------------------------------------------
// Movement patterns
// ---------------------------------------------------------------------------

export type MovementPattern = 'push' | 'pull' | 'legs' | 'core' | 'other';

/** The rotating Push/Pull/Legs split we plan against. */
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
  core: ['core'],
  other: ['cardio', 'full_body']
};

export const PATTERN_LABELS: Record<MovementPattern, string> = {
  push: 'Push',
  pull: 'Pull',
  legs: 'Legs',
  core: 'Core',
  other: 'Full Body'
};

export function patternForMuscleGroup(muscleGroup: MuscleGroup): MovementPattern {
  return MUSCLE_GROUP_PATTERN[muscleGroup] ?? 'other';
}

/**
 * Classify a logged session by majority movement pattern across the muscle
 * groups it trained. Only primary (push/pull/legs) patterns can win; ties are
 * broken by rotation order so classification is deterministic. Returns null
 * when the session contained no primary-pattern work (e.g. cardio only).
 */
export function classifyWorkoutPattern(muscleGroups: MuscleGroup[]): MovementPattern | null {
  const tally = new Map<MovementPattern, number>();

  for (const group of muscleGroups) {
    const pattern = patternForMuscleGroup(group);
    if (!PRIMARY_PATTERNS.includes(pattern)) continue;
    tally.set(pattern, (tally.get(pattern) ?? 0) + 1);
  }

  let winner: MovementPattern | null = null;
  let winnerCount = 0;

  for (const pattern of PRIMARY_PATTERNS) {
    const count = tally.get(pattern) ?? 0;
    if (count > winnerCount) {
      winner = pattern;
      winnerCount = count;
    }
  }

  return winner;
}

// ---------------------------------------------------------------------------
// Weekly split position
// ---------------------------------------------------------------------------

/** Start of the training week (Monday 00:00 local time) containing `date`. */
export function startOfTrainingWeek(date: Date | string = new Date()): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  // getDay(): 0=Sun..6=Sat — shift so Monday is day 0.
  const daysSinceMonday = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - daysSinceMonday);
  return result;
}

export interface SessionPatternRecord {
  startedAt: Date | string;
  pattern: MovementPattern | null;
}

/**
 * Decide which movement pattern today's session should train.
 *
 * Rules, in order:
 *   1. Continue the rotation from the most recent session of the week —
 *      i.e. start looking at the pattern that follows it.
 *   2. Return the first pattern in that rotation order not yet trained
 *      this week (so a missed day gets picked up rather than skipped).
 *   3. If all three patterns are already covered, simply advance the
 *      rotation (start of a second round through the split).
 */
export function suggestNextPattern(sessionsThisWeek: SessionPatternRecord[]): MovementPattern {
  const ordered = [...sessionsThisWeek].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );

  const mostRecent =
    ordered.find((s) => s.pattern !== null && PRIMARY_PATTERNS.includes(s.pattern))?.pattern ?? null;

  const trained = new Set(ordered.map((s) => s.pattern).filter(Boolean) as MovementPattern[]);

  const startIndex = mostRecent ? (PRIMARY_PATTERNS.indexOf(mostRecent) + 1) % PRIMARY_PATTERNS.length : 0;

  for (let offset = 0; offset < PRIMARY_PATTERNS.length; offset += 1) {
    const candidate = PRIMARY_PATTERNS[(startIndex + offset) % PRIMARY_PATTERNS.length]!;
    if (!trained.has(candidate)) return candidate;
  }

  return PRIMARY_PATTERNS[startIndex]!;
}

/** Human-readable justification shown next to the generated plan. */
export function describePlanRationale(
  pattern: MovementPattern,
  sessionsThisWeek: SessionPatternRecord[]
): string {
  const trained = PRIMARY_PATTERNS.filter((p) => sessionsThisWeek.some((s) => s.pattern === p));

  if (trained.length === 0) {
    return `First session of the week — starting the split with ${PATTERN_LABELS[pattern]}.`;
  }

  const labels = trained.map((p) => PATTERN_LABELS[p]).join(' and ');
  return `You already trained ${labels} this week, so ${PATTERN_LABELS[pattern]} is next in your split.`;
}

// ---------------------------------------------------------------------------
// Plan assembly & Station tagging
// ---------------------------------------------------------------------------

export interface PlanCandidateExercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  category: string | null;
  imageUrl?: string | null;
  station?: string | null;
}

/**
 * Determine or infer equipment station compatibility for Express Super-Sets.
 */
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
 * Score a candidate for inclusion in today's plan. Familiar exercises rank
 * highest (the user has demonstrated they can and will do them), compounds
 * outrank isolation work so the session is anchored by big lifts, and a small
 * recency penalty keeps consecutive sessions from being carbon copies.
 */
function scoreCandidate(
  exercise: PlanCandidateExercise,
  usage: Map<string, ExerciseUsageStat>,
  now: Date
): number {
  const stat = usage.get(exercise.id);
  let score = 0;

  if (stat) {
    score += 40 + Math.min(stat.timesPerformed, 20) * 3;

    if (stat.lastPerformedAt) {
      const daysAgo = (now.getTime() - new Date(stat.lastPerformedAt).getTime()) / 86_400_000;
      // Trained in the last 2 days -> deprioritize; otherwise no penalty.
      if (daysAgo < 2) score -= 30;
    }
  }

  if (exercise.category === 'compound') score += 15;

  return score;
}

/**
 * Build today's suggested exercise list for `pattern`.
 *
 * Slots are filled round-robin across the pattern's muscle groups so a Push
 * day never returns five chest movements, then remaining slots are filled by
 * overall score.
 */
export function buildSuggestedPlan(options: {
  pattern: MovementPattern;
  catalog: PlanCandidateExercise[];
  usage?: ExerciseUsageStat[];
  excludeExerciseIds?: string[];
  targetCount?: number;
  now?: Date;
}): PlanCandidateExercise[] {
  const {
    pattern,
    catalog,
    usage = [],
    excludeExerciseIds = [],
    targetCount = DEFAULT_PLAN_SIZE,
    now = new Date()
  } = options;

  if (targetCount <= 0) return [];

  const usageMap = new Map(usage.map((stat) => [stat.exerciseId, stat]));
  const excluded = new Set(excludeExerciseIds);
  const targetGroups = PATTERN_MUSCLE_GROUPS[pattern];

  const eligible = catalog
    .filter((exercise) => targetGroups.includes(exercise.muscleGroup) && !excluded.has(exercise.id))
    .map((exercise) => ({ exercise, score: scoreCandidate(exercise, usageMap, now) }))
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

  return picked;
}
