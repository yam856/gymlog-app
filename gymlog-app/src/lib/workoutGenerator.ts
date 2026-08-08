/**
 * Multi-Program Generator & Express Super-Set Engine.
 *
 * DB-agnostic, pure utility for generating program templates, workouts,
 * and Express Super-Sets based on user preferences and station compatibility.
 * Supports templates like UPPER_1, UPPER_2, LOWER_1, LOWER_2, PUSH_1, PULL_1, etc.
 */
import type { EquipmentType, MuscleGroup } from '@/types';
import type { UserPreferences, WorkoutSplit } from '@/types/user';
import { getStationForExercise, type ExerciseUsageStat, type PlanCandidateExercise } from './planner';

export type WorkoutTemplateKey =
  | 'UPPER_1'
  | 'UPPER_2'
  | 'LOWER_1'
  | 'LOWER_2'
  | 'PUSH_1'
  | 'PUSH_2'
  | 'PULL_1'
  | 'PULL_2'
  | 'FULL_BODY_1'
  | 'FULL_BODY_2';

export interface ExerciseSlotDefinition {
  targetMuscle: MuscleGroup;
  category?: 'compound' | 'isolation';
  preferredExerciseNames?: string[];
}

export interface WorkoutTemplate {
  key: WorkoutTemplateKey;
  name: string;
  split: WorkoutSplit;
  targetMuscleGroups: MuscleGroup[];
  description: string;
  focus: string;
  exerciseSlots: ExerciseSlotDefinition[];
}

export interface GeneratedExerciseSlot {
  exerciseId: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  category: string | null;
  imageUrl?: string | null;
  station?: string | null;
  superSetGroupId?: string | null;
  targetSets: number;
  targetReps: string;
  targetRpe?: number;
  restPeriodSeconds: number;
  notes?: string;
}

export interface GeneratedWorkout {
  templateKey: WorkoutTemplateKey;
  templateName: string;
  split: WorkoutSplit;
  description: string;
  focus: string;
  exercises: GeneratedExerciseSlot[];
}

export interface GeneratedProgram {
  split: WorkoutSplit;
  daysPerWeek: number;
  fitnessGoal: string;
  workouts: GeneratedWorkout[];
}

export interface LoggedWorkoutHistoryItem {
  id?: string;
  startedAt: Date | string;
  templateKey?: WorkoutTemplateKey | null;
  name?: string | null;
  notes?: string | null;
  exerciseMuscleGroups?: MuscleGroup[];
}

export interface WorkoutRecommendationResult {
  recommendedTemplate: WorkoutTemplate;
  rationale: string;
  availableTemplates: WorkoutTemplate[];
  lastPerformedMap: Record<WorkoutTemplateKey, string | null>;
}

// ---------------------------------------------------------------------------
// Express Super-Set Interfaces
// ---------------------------------------------------------------------------

export interface SuperSetGroup {
  id: string;
  name: string;
  station: string;
  exercises: GeneratedExerciseSlot[];
  restPeriodSeconds: number;
}

export interface GeneratedSuperSetWorkout extends GeneratedWorkout {
  isExpressSuperSet: boolean;
  superSetGroups: SuperSetGroup[];
  standaloneExercises: GeneratedExerciseSlot[];
  totalEstimatedMinutes: number;
}

// ---------------------------------------------------------------------------
// Template Definitions
// ---------------------------------------------------------------------------

export const WORKOUT_TEMPLATES: Record<WorkoutTemplateKey, WorkoutTemplate> = {
  UPPER_1: {
    key: 'UPPER_1',
    name: 'Upper Body 1 (Horizontal Focus)',
    split: 'UPPER_LOWER',
    targetMuscleGroups: ['chest', 'back', 'shoulders', 'biceps', 'triceps'],
    description: 'Heavy horizontal pushing and pulling focus with arm accessories.',
    focus: 'Horizontal Push & Pull / Heavy Strength',
    exerciseSlots: [
      {
        targetMuscle: 'chest',
        category: 'compound',
        preferredExerciseNames: ['Barbell Bench Press', 'Dumbbell Bench Press', 'Machine Chest Press']
      },
      {
        targetMuscle: 'back',
        category: 'compound',
        preferredExerciseNames: ['Barbell Row', 'Seated Cable Row', 'Dumbbell Row', 'T-Bar Row']
      },
      {
        targetMuscle: 'shoulders',
        category: 'compound',
        preferredExerciseNames: ['Overhead Press', 'Dumbbell Shoulder Press', 'Machine Shoulder Press']
      },
      {
        targetMuscle: 'chest',
        category: 'isolation',
        preferredExerciseNames: ['Dumbbell Fly', 'Cable Chest Fly']
      },
      {
        targetMuscle: 'biceps',
        category: 'isolation',
        preferredExerciseNames: ['Barbell Curl', 'Dumbbell Curl', 'Preacher Curl']
      },
      {
        targetMuscle: 'triceps',
        category: 'isolation',
        preferredExerciseNames: ['Triceps Pushdown', 'Close-Grip Bench Press', 'Dips']
      }
    ]
  },
  UPPER_2: {
    key: 'UPPER_2',
    name: 'Upper Body 2 (Vertical & Incline Focus)',
    split: 'UPPER_LOWER',
    targetMuscleGroups: ['chest', 'back', 'shoulders', 'biceps', 'triceps'],
    description: 'Incline presses, vertical pull movements, lateral shoulder work and arm accessories.',
    focus: 'Vertical Pull & Incline Push / Hypertrophy',
    exerciseSlots: [
      {
        targetMuscle: 'chest',
        category: 'compound',
        preferredExerciseNames: ['Incline Barbell Bench Press', 'Dumbbell Bench Press']
      },
      {
        targetMuscle: 'back',
        category: 'compound',
        preferredExerciseNames: ['Pull-Up', 'Lat Pulldown']
      },
      {
        targetMuscle: 'shoulders',
        category: 'isolation',
        preferredExerciseNames: ['Lateral Raise', 'Face Pull', 'Arnold Press']
      },
      {
        targetMuscle: 'back',
        category: 'compound',
        preferredExerciseNames: ['Dumbbell Row', 'Seated Cable Row', 'Barbell Row']
      },
      {
        targetMuscle: 'biceps',
        category: 'isolation',
        preferredExerciseNames: ['Hammer Curl', 'Cable Curl', 'Dumbbell Curl']
      },
      {
        targetMuscle: 'triceps',
        category: 'isolation',
        preferredExerciseNames: ['Skull Crusher', 'Overhead Triceps Extension', 'Triceps Pushdown']
      }
    ]
  },
  LOWER_1: {
    key: 'LOWER_1',
    name: 'Lower Body 1 (Quad & Squat Focus)',
    split: 'UPPER_LOWER',
    targetMuscleGroups: ['legs', 'glutes', 'core'],
    description: 'Heavy quad-dominant squatting paired with hamstring work, glutes, and core.',
    focus: 'Squat & Quad Dominant',
    exerciseSlots: [
      {
        targetMuscle: 'legs',
        category: 'compound',
        preferredExerciseNames: ['Back Squat', 'Leg Press', 'Front Squat']
      },
      {
        targetMuscle: 'legs',
        category: 'compound',
        preferredExerciseNames: ['Romanian Deadlift', 'Leg Curl']
      },
      {
        targetMuscle: 'legs',
        category: 'compound',
        preferredExerciseNames: ['Walking Lunge', 'Bulgarian Split Squat', 'Leg Extension']
      },
      {
        targetMuscle: 'glutes',
        category: 'compound',
        preferredExerciseNames: ['Hip Thrust', 'Glute Bridge', 'Cable Kickback']
      },
      {
        targetMuscle: 'legs',
        category: 'isolation',
        preferredExerciseNames: ['Calf Raise']
      },
      {
        targetMuscle: 'core',
        category: 'isolation',
        preferredExerciseNames: ['Plank', 'Cable Crunch', 'Russian Twist']
      }
    ]
  },
  LOWER_2: {
    key: 'LOWER_2',
    name: 'Lower Body 2 (Posterior Chain Focus)',
    split: 'UPPER_LOWER',
    targetMuscleGroups: ['back', 'legs', 'glutes', 'core'],
    description: 'Posterior chain deadlifts, hip extension, unilateral quads, and abs.',
    focus: 'Deadlift & Posterior Chain',
    exerciseSlots: [
      {
        targetMuscle: 'back',
        category: 'compound',
        preferredExerciseNames: ['Deadlift', 'Barbell Row']
      },
      {
        targetMuscle: 'legs',
        category: 'compound',
        preferredExerciseNames: ['Front Squat', 'Bulgarian Split Squat', 'Leg Press']
      },
      {
        targetMuscle: 'legs',
        category: 'isolation',
        preferredExerciseNames: ['Leg Curl', 'Leg Extension']
      },
      {
        targetMuscle: 'glutes',
        category: 'compound',
        preferredExerciseNames: ['Hip Thrust', 'Cable Kickback']
      },
      {
        targetMuscle: 'legs',
        category: 'isolation',
        preferredExerciseNames: ['Calf Raise']
      },
      {
        targetMuscle: 'core',
        category: 'isolation',
        preferredExerciseNames: ['Hanging Leg Raise', 'Ab Wheel Rollout', 'Cable Crunch']
      }
    ]
  },
  PUSH_1: {
    key: 'PUSH_1',
    name: 'Push 1 (Heavy Chest Focus)',
    split: 'PUSH_PULL',
    targetMuscleGroups: ['chest', 'shoulders', 'triceps'],
    description: 'Heavy chest press focus supported by shoulder pressing and triceps.',
    focus: 'Chest Heavy Push',
    exerciseSlots: [
      { targetMuscle: 'chest', category: 'compound', preferredExerciseNames: ['Barbell Bench Press', 'Dumbbell Bench Press'] },
      { targetMuscle: 'shoulders', category: 'compound', preferredExerciseNames: ['Overhead Press', 'Dumbbell Shoulder Press'] },
      { targetMuscle: 'chest', category: 'compound', preferredExerciseNames: ['Incline Barbell Bench Press', 'Push-Up'] },
      { targetMuscle: 'shoulders', category: 'isolation', preferredExerciseNames: ['Lateral Raise'] },
      { targetMuscle: 'triceps', category: 'isolation', preferredExerciseNames: ['Triceps Pushdown', 'Dips'] }
    ]
  },
  PUSH_2: {
    key: 'PUSH_2',
    name: 'Push 2 (Shoulder & Incline Focus)',
    split: 'PUSH_PULL',
    targetMuscleGroups: ['shoulders', 'chest', 'triceps'],
    description: 'Overhead shoulder press and incline chest emphasis with triceps extension.',
    focus: 'Shoulders & Incline Focus',
    exerciseSlots: [
      { targetMuscle: 'shoulders', category: 'compound', preferredExerciseNames: ['Overhead Press', 'Dumbbell Shoulder Press'] },
      { targetMuscle: 'chest', category: 'compound', preferredExerciseNames: ['Incline Barbell Bench Press', 'Dumbbell Bench Press'] },
      { targetMuscle: 'chest', category: 'isolation', preferredExerciseNames: ['Cable Chest Fly', 'Dumbbell Fly'] },
      { targetMuscle: 'shoulders', category: 'isolation', preferredExerciseNames: ['Lateral Raise', 'Arnold Press'] },
      { targetMuscle: 'triceps', category: 'isolation', preferredExerciseNames: ['Skull Crusher', 'Overhead Triceps Extension'] }
    ]
  },
  PULL_1: {
    key: 'PULL_1',
    name: 'Pull 1 (Horizontal Back Focus)',
    split: 'PUSH_PULL',
    targetMuscleGroups: ['back', 'biceps'],
    description: 'Heavy rows and upper back thickness paired with bicep curls.',
    focus: 'Back Thickness & Biceps',
    exerciseSlots: [
      { targetMuscle: 'back', category: 'compound', preferredExerciseNames: ['Barbell Row', 'Dumbbell Row'] },
      { targetMuscle: 'back', category: 'compound', preferredExerciseNames: ['Lat Pulldown', 'Pull-Up'] },
      { targetMuscle: 'back', category: 'compound', preferredExerciseNames: ['Seated Cable Row', 'T-Bar Row'] },
      { targetMuscle: 'shoulders', category: 'isolation', preferredExerciseNames: ['Face Pull'] },
      { targetMuscle: 'biceps', category: 'isolation', preferredExerciseNames: ['Barbell Curl', 'Dumbbell Curl'] }
    ]
  },
  PULL_2: {
    key: 'PULL_2',
    name: 'Pull 2 (Vertical Pull & Deadlift Focus)',
    split: 'PUSH_PULL',
    targetMuscleGroups: ['back', 'biceps'],
    description: 'Deadlift or heavy pulldowns for back width and arm development.',
    focus: 'Back Width & Posterior Chain',
    exerciseSlots: [
      { targetMuscle: 'back', category: 'compound', preferredExerciseNames: ['Deadlift', 'Pull-Up'] },
      { targetMuscle: 'back', category: 'compound', preferredExerciseNames: ['Lat Pulldown', 'Seated Cable Row'] },
      { targetMuscle: 'back', category: 'compound', preferredExerciseNames: ['Dumbbell Row', 'T-Bar Row'] },
      { targetMuscle: 'biceps', category: 'isolation', preferredExerciseNames: ['Hammer Curl', 'Cable Curl'] },
      { targetMuscle: 'biceps', category: 'isolation', preferredExerciseNames: ['Preacher Curl', 'Dumbbell Curl'] }
    ]
  },
  FULL_BODY_1: {
    key: 'FULL_BODY_1',
    name: 'Full Body 1 (Squat & Push Focus)',
    split: 'FULL_BODY',
    targetMuscleGroups: ['legs', 'chest', 'back', 'shoulders', 'core'],
    description: 'Comprehensive full body training session anchored by back squats and bench press.',
    focus: 'Squat & Bench Press Heavy',
    exerciseSlots: [
      { targetMuscle: 'legs', category: 'compound', preferredExerciseNames: ['Back Squat', 'Leg Press'] },
      { targetMuscle: 'chest', category: 'compound', preferredExerciseNames: ['Barbell Bench Press', 'Dumbbell Bench Press'] },
      { targetMuscle: 'back', category: 'compound', preferredExerciseNames: ['Barbell Row', 'Lat Pulldown'] },
      { targetMuscle: 'shoulders', category: 'isolation', preferredExerciseNames: ['Lateral Raise', 'Overhead Press'] },
      { targetMuscle: 'core', category: 'isolation', preferredExerciseNames: ['Plank', 'Cable Crunch'] }
    ]
  },
  FULL_BODY_2: {
    key: 'FULL_BODY_2',
    name: 'Full Body 2 (Hinge & Press Focus)',
    split: 'FULL_BODY',
    targetMuscleGroups: ['legs', 'back', 'shoulders', 'biceps', 'triceps'],
    description: 'Full body session featuring hip hinging, overhead pressing, and vertical pull.',
    focus: 'Deadlift / RDL & Overhead Press',
    exerciseSlots: [
      { targetMuscle: 'legs', category: 'compound', preferredExerciseNames: ['Romanian Deadlift', 'Deadlift'] },
      { targetMuscle: 'shoulders', category: 'compound', preferredExerciseNames: ['Overhead Press', 'Dumbbell Shoulder Press'] },
      { targetMuscle: 'back', category: 'compound', preferredExerciseNames: ['Pull-Up', 'Seated Cable Row'] },
      { targetMuscle: 'biceps', category: 'isolation', preferredExerciseNames: ['Dumbbell Curl', 'Hammer Curl'] },
      { targetMuscle: 'triceps', category: 'isolation', preferredExerciseNames: ['Triceps Pushdown', 'Dips'] }
    ]
  }
};

// ---------------------------------------------------------------------------
// Express Super-Set Compatibility Helpers
// ---------------------------------------------------------------------------

/**
 * Checks if two muscle groups are non-competing (allowing antagonist/distal pairing).
 */
export function areMuscleGroupsNonCompeting(mg1: MuscleGroup, mg2: MuscleGroup): boolean {
  if (mg1 === mg2) return false;

  const pushGroups = ['chest', 'shoulders', 'triceps'];
  const pullGroups = ['back', 'biceps'];
  const legGroups = ['legs', 'glutes'];

  // Opposite push / pull (Chest vs Back, Shoulders vs Back, Biceps vs Triceps)
  if ((pushGroups.includes(mg1) && pullGroups.includes(mg2)) || (pullGroups.includes(mg1) && pushGroups.includes(mg2))) {
    return true;
  }

  // Arms internal antagonist (biceps vs triceps)
  if ((mg1 === 'biceps' && mg2 === 'triceps') || (mg1 === 'triceps' && mg2 === 'biceps')) {
    return true;
  }

  // Core with anything
  if (mg1 === 'core' || mg2 === 'core') {
    return true;
  }

  // Upper vs Lower
  const upperGroups = ['chest', 'back', 'shoulders', 'biceps', 'triceps'];
  if ((upperGroups.includes(mg1) && legGroups.includes(mg2)) || (legGroups.includes(mg1) && upperGroups.includes(mg2))) {
    return true;
  }

  return true;
}

/**
 * Pair a list of exercise slots into station-matched Express Super-Sets.
 */
export function pairExercisesIntoSuperSets(
  exercises: GeneratedExerciseSlot[],
  options?: { streamlinedRestSeconds?: number }
): {
  superSetGroups: SuperSetGroup[];
  standaloneExercises: GeneratedExerciseSlot[];
  pairedExercises: GeneratedExerciseSlot[];
} {
  const streamlinedRestSeconds = options?.streamlinedRestSeconds ?? 45;

  // Annotate exercises with stations
  const annotated = exercises.map((ex) => ({
    ...ex,
    station: ex.station || getStationForExercise(ex)
  }));

  const superSetGroups: SuperSetGroup[] = [];
  const assignedIds = new Set<string>();

  // Group by station
  const stationMap = new Map<string, typeof annotated>();
  for (const ex of annotated) {
    const station = ex.station || 'general';
    if (!stationMap.has(station)) stationMap.set(station, []);
    stationMap.get(station)?.push(ex);
  }

  let groupCounter = 1;

  // Pass 1: Pair non-competing exercises sharing the exact same station
  for (const [station, items] of Array.from(stationMap.entries())) {
    const unassignedInStation = items.filter((item) => !assignedIds.has(item.exerciseId));

    for (let i = 0; i < unassignedInStation.length; i++) {
      const first = unassignedInStation[i];
      if (!first || assignedIds.has(first.exerciseId)) continue;

      for (let j = i + 1; j < unassignedInStation.length; j++) {
        const second = unassignedInStation[j];
        if (!second || assignedIds.has(second.exerciseId)) continue;

        if (areMuscleGroupsNonCompeting(first.muscleGroup, second.muscleGroup)) {
          const groupId = `superset_${groupCounter++}`;
          const stationLabel = station.replace('_', ' ').toUpperCase();

          first.superSetGroupId = groupId;
          first.restPeriodSeconds = streamlinedRestSeconds;
          second.superSetGroupId = groupId;
          second.restPeriodSeconds = streamlinedRestSeconds;

          assignedIds.add(first.exerciseId);
          assignedIds.add(second.exerciseId);

          superSetGroups.push({
            id: groupId,
            name: `Super-Set ${superSetGroups.length + 1} (${first.muscleGroup.toUpperCase()} & ${second.muscleGroup.toUpperCase()} - ${stationLabel})`,
            station,
            exercises: [first, second],
            restPeriodSeconds: streamlinedRestSeconds
          });

          break;
        }
      }
    }
  }

  // Pass 2: Secondary pairing across portable stations (e.g., dumbbells + bodyweight)
  const remainingUnassigned = annotated.filter((item) => !assignedIds.has(item.exerciseId));
  const portableStations = ['dumbbells', 'bench_bodyweight', 'cable'];

  for (let i = 0; i < remainingUnassigned.length; i++) {
    const first = remainingUnassigned[i];
    if (!first || assignedIds.has(first.exerciseId)) continue;
    if (!first.station || !portableStations.includes(first.station)) continue;

    for (let j = i + 1; j < remainingUnassigned.length; j++) {
      const second = remainingUnassigned[j];
      if (!second || assignedIds.has(second.exerciseId)) continue;
      if (!second.station || !portableStations.includes(second.station)) continue;

      if (areMuscleGroupsNonCompeting(first.muscleGroup, second.muscleGroup)) {
        const groupId = `superset_${groupCounter++}`;
        const stationLabel = `${first.station}/${second.station}`.replace(/_/g, ' ').toUpperCase();

        first.superSetGroupId = groupId;
        first.restPeriodSeconds = streamlinedRestSeconds;
        second.superSetGroupId = groupId;
        second.restPeriodSeconds = streamlinedRestSeconds;

        assignedIds.add(first.exerciseId);
        assignedIds.add(second.exerciseId);

        superSetGroups.push({
          id: groupId,
          name: `Super-Set ${superSetGroups.length + 1} (${first.muscleGroup.toUpperCase()} & ${second.muscleGroup.toUpperCase()} - ${stationLabel})`,
          station: `${first.station}_${second.station}`,
          exercises: [first, second],
          restPeriodSeconds: streamlinedRestSeconds
        });

        break;
      }
    }
  }

  const standaloneExercises = annotated.filter((item) => !assignedIds.has(item.exerciseId));
  const pairedExercises = annotated;

  return {
    superSetGroups,
    standaloneExercises,
    pairedExercises
  };
}

/**
 * Generate an Express Super-Set Workout with paired station groups and streamlined rest.
 */
export function generateExpressSuperSetWorkout(options: {
  templateKey?: WorkoutTemplateKey;
  catalog: PlanCandidateExercise[];
  fitnessGoal?: string | null;
  usage?: ExerciseUsageStat[];
  excludeExerciseIds?: string[];
  streamlinedRestSeconds?: number;
}): GeneratedSuperSetWorkout {
  const {
    templateKey = 'UPPER_1',
    catalog,
    fitnessGoal = 'hypertrophy',
    usage = [],
    excludeExerciseIds = [],
    streamlinedRestSeconds = 45
  } = options;

  const baseWorkout = generateWorkoutFromTemplate({
    templateKey,
    catalog,
    fitnessGoal,
    usage,
    excludeExerciseIds
  });

  const { superSetGroups, standaloneExercises, pairedExercises } = pairExercisesIntoSuperSets(
    baseWorkout.exercises,
    { streamlinedRestSeconds }
  );

  return {
    ...baseWorkout,
    templateName: `${baseWorkout.templateName} (Express Super-Set)`,
    description: `Time-efficient Express session pairing station-matched super-sets with streamlined rest.`,
    isExpressSuperSet: true,
    superSetGroups,
    standaloneExercises,
    exercises: pairedExercises,
    totalEstimatedMinutes: Math.round(pairedExercises.length * 4.5) // ~25-30 min express workout
  };
}

// ---------------------------------------------------------------------------
// Recommendation Helpers
// ---------------------------------------------------------------------------

/**
 * Matches a logged workout history item to one of the available template keys.
 */
export function identifyWorkoutTemplateKey(
  item: LoggedWorkoutHistoryItem,
  availableKeys: WorkoutTemplateKey[]
): WorkoutTemplateKey | null {
  if (item.templateKey && availableKeys.includes(item.templateKey)) {
    return item.templateKey;
  }

  const textToSearch = `${item.name ?? ''} ${item.notes ?? ''}`.toUpperCase();

  for (const key of availableKeys) {
    if (textToSearch.includes(key.toUpperCase())) {
      return key;
    }
  }

  for (const key of availableKeys) {
    const template = WORKOUT_TEMPLATES[key];
    if (template && template.name && textToSearch.includes(template.name.toUpperCase())) {
      return key;
    }
  }

  if (textToSearch.includes('UPPER 1') || textToSearch.includes('HORIZONTAL')) return availableKeys.find(k => k === 'UPPER_1') ?? null;
  if (textToSearch.includes('UPPER 2') || textToSearch.includes('VERTICAL')) return availableKeys.find(k => k === 'UPPER_2') ?? null;
  if (textToSearch.includes('LOWER 1') || textToSearch.includes('SQUAT')) return availableKeys.find(k => k === 'LOWER_1') ?? null;
  if (textToSearch.includes('LOWER 2') || textToSearch.includes('DEADLIFT')) return availableKeys.find(k => k === 'LOWER_2') ?? null;

  return null;
}

/**
 * Recommends the most overdue workout template based on user preferences and recent history.
 */
export function recommendNextWorkout(options: {
  preferences?: Partial<UserPreferences> | null;
  recentWorkouts?: LoggedWorkoutHistoryItem[];
}): WorkoutRecommendationResult {
  const { preferences, recentWorkouts = [] } = options;
  const split: WorkoutSplit = preferences?.workoutSplit ?? 'UPPER_LOWER';
  const availableTemplates = getAvailableTemplatesForSplit(split);
  const availableKeys = availableTemplates.map((t) => t.key);

  const lastPerformedMap: Record<WorkoutTemplateKey, string | null> = {
    UPPER_1: null,
    UPPER_2: null,
    LOWER_1: null,
    LOWER_2: null,
    PUSH_1: null,
    PUSH_2: null,
    PULL_1: null,
    PULL_2: null,
    FULL_BODY_1: null,
    FULL_BODY_2: null
  };

  const sortedWorkouts = [...recentWorkouts].sort((a, b) => {
    return new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime();
  });

  for (const workout of sortedWorkouts) {
    const key = identifyWorkoutTemplateKey(workout, availableKeys);
    if (key && !lastPerformedMap[key]) {
      lastPerformedMap[key] = new Date(workout.startedAt).toISOString();
    }
  }

  let recommendedKey: WorkoutTemplateKey;
  let rationale = '';

  const neverPerformed = availableTemplates.filter((t) => !lastPerformedMap[t.key]);

  if (neverPerformed.length === availableTemplates.length) {
    recommendedKey = availableTemplates[0]?.key ?? 'UPPER_1';
    rationale = `Recommended starting workout for your ${split.replace('_', ' ')} split.`;
  } else if (neverPerformed.length > 0) {
    const lastLogged = sortedWorkouts[0];
    const lastLoggedKey = lastLogged ? identifyWorkoutTemplateKey(lastLogged, availableKeys) : null;

    if (split === 'UPPER_LOWER' && lastLoggedKey) {
      const isLastUpper = lastLoggedKey.startsWith('UPPER');
      const targetCategory = isLastUpper ? 'LOWER' : 'UPPER';
      const neverInTarget = neverPerformed.find((t) => t.key.startsWith(targetCategory));
      recommendedKey = neverInTarget ? neverInTarget.key : (neverPerformed[0]?.key ?? 'UPPER_1');
    } else if (split === 'PUSH_PULL' && lastLoggedKey) {
      const isLastPush = lastLoggedKey.startsWith('PUSH');
      const targetCategory = isLastPush ? 'PULL' : 'PUSH';
      const neverInTarget = neverPerformed.find((t) => t.key.startsWith(targetCategory));
      recommendedKey = neverInTarget ? neverInTarget.key : (neverPerformed[0]?.key ?? 'UPPER_1');
    } else {
      recommendedKey = neverPerformed[0]?.key ?? 'UPPER_1';
    }

    const recTemplate = WORKOUT_TEMPLATES[recommendedKey];
    rationale = `${recTemplate?.name ?? 'Recommended Workout'} is recommended next as it hasn't been completed yet.`;
  } else {
    const defaultKey = availableTemplates[0]?.key ?? 'UPPER_1';
    let oldestKey: WorkoutTemplateKey = defaultKey;
    const firstPerf = lastPerformedMap[oldestKey];
    let oldestTime = firstPerf ? new Date(firstPerf).getTime() : 0;

    for (const template of availableTemplates) {
      const perf = lastPerformedMap[template.key];
      const time = perf ? new Date(perf).getTime() : 0;
      if (time < oldestTime) {
        oldestTime = time;
        oldestKey = template.key;
      }
    }

    recommendedKey = oldestKey;
    const recTemplate = WORKOUT_TEMPLATES[recommendedKey];
    const daysAgo = Math.floor((Date.now() - oldestTime) / (1000 * 60 * 60 * 24));
    const timePhrase = daysAgo === 0 ? 'today' : daysAgo === 1 ? 'yesterday' : `${daysAgo} days ago`;
    rationale = `${recTemplate?.name ?? 'Recommended Workout'} was last completed ${timePhrase} and is overdue in your routine.`;
  }

  const recTemplate = WORKOUT_TEMPLATES[recommendedKey] ?? WORKOUT_TEMPLATES.UPPER_1;

  return {
    recommendedTemplate: recTemplate,
    rationale,
    availableTemplates,
    lastPerformedMap
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Returns list of available templates for a given workout split.
 */
export function getAvailableTemplatesForSplit(split?: WorkoutSplit | null): WorkoutTemplate[] {
  const activeSplit: WorkoutSplit = split ?? 'UPPER_LOWER';

  switch (activeSplit) {
    case 'UPPER_LOWER':
      return [
        WORKOUT_TEMPLATES.UPPER_1,
        WORKOUT_TEMPLATES.UPPER_2,
        WORKOUT_TEMPLATES.LOWER_1,
        WORKOUT_TEMPLATES.LOWER_2
      ];
    case 'PUSH_PULL':
      return [
        WORKOUT_TEMPLATES.PUSH_1,
        WORKOUT_TEMPLATES.PUSH_2,
        WORKOUT_TEMPLATES.PULL_1,
        WORKOUT_TEMPLATES.PULL_2
      ];
    case 'PPL':
      return [
        WORKOUT_TEMPLATES.PUSH_1,
        WORKOUT_TEMPLATES.PULL_1,
        WORKOUT_TEMPLATES.LOWER_1
      ];
    case 'FULL_BODY':
      return [
        WORKOUT_TEMPLATES.FULL_BODY_1,
        WORKOUT_TEMPLATES.FULL_BODY_2
      ];
    default:
      return [
        WORKOUT_TEMPLATES.UPPER_1,
        WORKOUT_TEMPLATES.UPPER_2,
        WORKOUT_TEMPLATES.LOWER_1,
        WORKOUT_TEMPLATES.LOWER_2
      ];
  }
}

/**
 * Get single template by key.
 */
export function getTemplateByKey(key: WorkoutTemplateKey): WorkoutTemplate | undefined {
  return WORKOUT_TEMPLATES[key];
}

/**
 * Calculate sets, reps, RPE, rest parameters based on fitness goal and movement category.
 */
export function getGoalParameters(
  fitnessGoal?: string | null,
  category?: 'compound' | 'isolation' | string | null
): { targetSets: number; targetReps: string; targetRpe: number; restPeriodSeconds: number } {
  const goal = (fitnessGoal ?? 'hypertrophy').toLowerCase();
  const isCompound = category === 'compound';

  if (goal.includes('strength')) {
    return {
      targetSets: isCompound ? 4 : 3,
      targetReps: isCompound ? '4-6' : '6-8',
      targetRpe: isCompound ? 8.5 : 8.0,
      restPeriodSeconds: isCompound ? 180 : 120
    };
  }

  if (goal.includes('endurance') || goal.includes('fat_loss')) {
    return {
      targetSets: 3,
      targetReps: isCompound ? '12-15' : '15-20',
      targetRpe: 7.5,
      restPeriodSeconds: isCompound ? 60 : 45
    };
  }

  // Default: Hypertrophy
  return {
    targetSets: isCompound ? 4 : 3,
    targetReps: isCompound ? '8-10' : '10-12',
    targetRpe: 8.0,
    restPeriodSeconds: isCompound ? 120 : 90
  };
}

/**
 * Generate a single workout from a template and exercise catalog.
 */
export function generateWorkoutFromTemplate(options: {
  templateKey: WorkoutTemplateKey;
  catalog: PlanCandidateExercise[];
  fitnessGoal?: string | null;
  usage?: ExerciseUsageStat[];
  excludeExerciseIds?: string[];
}): GeneratedWorkout {
  const { templateKey, catalog, fitnessGoal, usage = [], excludeExerciseIds = [] } = options;

  const template = WORKOUT_TEMPLATES[templateKey];
  if (!template) {
    throw new Error(`Unknown workout template key: ${templateKey}`);
  }

  const usageMap = new Map(usage.map((u) => [u.exerciseId, u]));
  const excluded = new Set(excludeExerciseIds);
  const selectedIds = new Set<string>();

  const generatedExercises: GeneratedExerciseSlot[] = [];

  for (const slotDef of template.exerciseSlots) {
    const availableCatalog = catalog.filter(
      (e) => !excluded.has(e.id) && !selectedIds.has(e.id)
    );

    let bestMatch: PlanCandidateExercise | undefined;

    if (slotDef.preferredExerciseNames && slotDef.preferredExerciseNames.length > 0) {
      for (const prefName of slotDef.preferredExerciseNames) {
        bestMatch = availableCatalog.find(
          (e) => e.name.toLowerCase() === prefName.toLowerCase()
        );
        if (bestMatch) break;
      }
    }

    if (!bestMatch) {
      const muscleAndCategory = availableCatalog.filter(
        (e) =>
          e.muscleGroup === slotDef.targetMuscle &&
          (!slotDef.category || e.category === slotDef.category)
      );

      if (muscleAndCategory.length > 0) {
        muscleAndCategory.sort((a, b) => {
          const usageA = usageMap.get(a.id)?.timesPerformed ?? 0;
          const usageB = usageMap.get(b.id)?.timesPerformed ?? 0;
          return usageB - usageA || a.name.localeCompare(b.name);
        });
        bestMatch = muscleAndCategory[0];
      }
    }

    if (!bestMatch) {
      const muscleOnly = availableCatalog.filter(
        (e) => e.muscleGroup === slotDef.targetMuscle
      );
      if (muscleOnly.length > 0) {
        bestMatch = muscleOnly[0];
      }
    }

    if (!bestMatch && availableCatalog.length > 0) {
      bestMatch = availableCatalog[0];
    }

    if (bestMatch) {
      selectedIds.add(bestMatch.id);
      const goalParams = getGoalParameters(fitnessGoal, bestMatch.category);

      generatedExercises.push({
        exerciseId: bestMatch.id,
        name: bestMatch.name,
        muscleGroup: bestMatch.muscleGroup,
        equipment: bestMatch.equipment,
        category: bestMatch.category,
        imageUrl: bestMatch.imageUrl,
        station: bestMatch.station || getStationForExercise(bestMatch),
        targetSets: goalParams.targetSets,
        targetReps: goalParams.targetReps,
        targetRpe: goalParams.targetRpe,
        restPeriodSeconds: goalParams.restPeriodSeconds,
        notes: `Focus on clean form and progressive overload.`
      });
    }
  }

  return {
    templateKey: template.key,
    templateName: template.name,
    split: template.split,
    description: template.description,
    focus: template.focus,
    exercises: generatedExercises
  };
}

/**
 * Generate a full multi-workout program based on user preferences and exercise catalog.
 */
export function generateProgramForPreferences(
  preferences: UserPreferences,
  catalog: PlanCandidateExercise[],
  usage?: ExerciseUsageStat[]
): GeneratedProgram {
  const split: WorkoutSplit = preferences.workoutSplit ?? 'UPPER_LOWER';
  const daysPerWeek = preferences.daysPerWeek ?? 4;
  const fitnessGoal = preferences.fitnessGoal ?? 'hypertrophy';

  const templates = getAvailableTemplatesForSplit(split);

  const workouts = templates.map((template) =>
    generateWorkoutFromTemplate({
      templateKey: template.key,
      catalog,
      fitnessGoal,
      usage
    })
  );

  return {
    split,
    daysPerWeek,
    fitnessGoal,
    workouts
  };
}
