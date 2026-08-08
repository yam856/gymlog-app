import {
  areMuscleGroupsNonCompeting,
  generateExpressSuperSetWorkout,
  generateProgramForPreferences,
  generateWorkoutFromTemplate,
  getAvailableTemplatesForSplit,
  getGoalParameters,
  getTemplateByKey,
  identifyWorkoutTemplateKey,
  pairExercisesIntoSuperSets,
  recommendNextWorkout,
  WORKOUT_TEMPLATES
} from '../workoutGenerator';
import { getStationForExercise, type PlanCandidateExercise } from '../planner';

const mockCatalog: PlanCandidateExercise[] = [
  // Chest
  { id: '1', name: 'Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell', category: 'compound' },
  { id: '2', name: 'Incline Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell', category: 'compound' },
  { id: '3', name: 'Dumbbell Bench Press', muscleGroup: 'chest', equipment: 'dumbbell', category: 'compound' },
  { id: '4', name: 'Dumbbell Fly', muscleGroup: 'chest', equipment: 'dumbbell', category: 'isolation' },
  { id: '5', name: 'Cable Chest Fly', muscleGroup: 'chest', equipment: 'cable', category: 'isolation' },

  // Back
  { id: '6', name: 'Deadlift', muscleGroup: 'back', equipment: 'barbell', category: 'compound' },
  { id: '7', name: 'Barbell Row', muscleGroup: 'back', equipment: 'barbell', category: 'compound' },
  { id: '8', name: 'Pull-Up', muscleGroup: 'back', equipment: 'bodyweight', category: 'compound' },
  { id: '9', name: 'Lat Pulldown', muscleGroup: 'back', equipment: 'cable', category: 'compound' },
  { id: '10', name: 'Seated Cable Row', muscleGroup: 'back', equipment: 'cable', category: 'compound' },
  { id: '11', name: 'Dumbbell Row', muscleGroup: 'back', equipment: 'dumbbell', category: 'compound' },

  // Shoulders
  { id: '12', name: 'Overhead Press', muscleGroup: 'shoulders', equipment: 'barbell', category: 'compound' },
  { id: '13', name: 'Dumbbell Shoulder Press', muscleGroup: 'shoulders', equipment: 'dumbbell', category: 'compound' },
  { id: '14', name: 'Lateral Raise', muscleGroup: 'shoulders', equipment: 'dumbbell', category: 'isolation' },
  { id: '15', name: 'Face Pull', muscleGroup: 'shoulders', equipment: 'cable', category: 'isolation' },

  // Biceps
  { id: '16', name: 'Barbell Curl', muscleGroup: 'biceps', equipment: 'barbell', category: 'isolation' },
  { id: '17', name: 'Dumbbell Curl', muscleGroup: 'biceps', equipment: 'dumbbell', category: 'isolation' },
  { id: '18', name: 'Hammer Curl', muscleGroup: 'biceps', equipment: 'dumbbell', category: 'isolation' },
  { id: '19', name: 'Cable Curl', muscleGroup: 'biceps', equipment: 'cable', category: 'isolation' },

  // Triceps
  { id: '20', name: 'Triceps Pushdown', muscleGroup: 'triceps', equipment: 'cable', category: 'isolation' },
  { id: '21', name: 'Skull Crusher', muscleGroup: 'triceps', equipment: 'barbell', category: 'isolation' },
  { id: '22', name: 'Overhead Triceps Extension', muscleGroup: 'triceps', equipment: 'dumbbell', category: 'isolation' },
  { id: '23', name: 'Dips', muscleGroup: 'triceps', equipment: 'bodyweight', category: 'compound' },
  { id: '24', name: 'Close-Grip Bench Press', muscleGroup: 'triceps', equipment: 'barbell', category: 'compound' },

  // Legs
  { id: '25', name: 'Back Squat', muscleGroup: 'legs', equipment: 'barbell', category: 'compound' },
  { id: '26', name: 'Front Squat', muscleGroup: 'legs', equipment: 'barbell', category: 'compound' },
  { id: '27', name: 'Leg Press', muscleGroup: 'legs', equipment: 'machine', category: 'compound' },
  { id: '28', name: 'Romanian Deadlift', muscleGroup: 'legs', equipment: 'barbell', category: 'compound' },
  { id: '29', name: 'Leg Extension', muscleGroup: 'legs', equipment: 'machine', category: 'isolation' },
  { id: '30', name: 'Leg Curl', muscleGroup: 'legs', equipment: 'machine', category: 'isolation' },
  { id: '31', name: 'Walking Lunge', muscleGroup: 'legs', equipment: 'dumbbell', category: 'compound' },
  { id: '32', name: 'Bulgarian Split Squat', muscleGroup: 'legs', equipment: 'dumbbell', category: 'compound' },
  { id: '33', name: 'Calf Raise', muscleGroup: 'legs', equipment: 'machine', category: 'isolation' },

  // Glutes
  { id: '34', name: 'Hip Thrust', muscleGroup: 'glutes', equipment: 'barbell', category: 'compound' },
  { id: '35', name: 'Cable Kickback', muscleGroup: 'glutes', equipment: 'cable', category: 'isolation' },
  { id: '36', name: 'Glute Bridge', muscleGroup: 'glutes', equipment: 'bodyweight', category: 'isolation' },

  // Core
  { id: '37', name: 'Plank', muscleGroup: 'core', equipment: 'bodyweight', category: 'isolation' },
  { id: '38', name: 'Hanging Leg Raise', muscleGroup: 'core', equipment: 'bodyweight', category: 'isolation' },
  { id: '39', name: 'Cable Crunch', muscleGroup: 'core', equipment: 'cable', category: 'isolation' }
];

describe('workoutGenerator', () => {
  describe('getAvailableTemplatesForSplit', () => {
    it('returns UPPER_1, UPPER_2, LOWER_1, LOWER_2 for UPPER_LOWER split', () => {
      const templates = getAvailableTemplatesForSplit('UPPER_LOWER');
      expect(templates).toHaveLength(4);
      expect(templates.map((t) => t.key)).toEqual(['UPPER_1', 'UPPER_2', 'LOWER_1', 'LOWER_2']);
    });

    it('returns correct templates for PUSH_PULL, PPL, and FULL_BODY splits', () => {
      const pushPull = getAvailableTemplatesForSplit('PUSH_PULL');
      expect(pushPull.map((t) => t.key)).toEqual(['PUSH_1', 'PUSH_2', 'PULL_1', 'PULL_2']);

      const ppl = getAvailableTemplatesForSplit('PPL');
      expect(ppl.map((t) => t.key)).toEqual(['PUSH_1', 'PULL_1', 'LOWER_1']);

      const fullBody = getAvailableTemplatesForSplit('FULL_BODY');
      expect(fullBody.map((t) => t.key)).toEqual(['FULL_BODY_1', 'FULL_BODY_2']);
    });

    it('defaults to UPPER_LOWER if split is null or undefined', () => {
      const defaultTemplates = getAvailableTemplatesForSplit(null);
      expect(defaultTemplates.map((t) => t.key)).toEqual(['UPPER_1', 'UPPER_2', 'LOWER_1', 'LOWER_2']);
    });
  });

  describe('getTemplateByKey', () => {
    it('retrieves template definition by key', () => {
      const template = getTemplateByKey('UPPER_1');
      expect(template).toBeDefined();
      expect(template?.name).toContain('Upper Body 1');
      expect(template?.split).toBe('UPPER_LOWER');
    });

    it('returns undefined for invalid key', () => {
      expect(getTemplateByKey('INVALID' as any)).toBeUndefined();
    });
  });

  describe('getGoalParameters', () => {
    it('returns strength goal parameters', () => {
      const compound = getGoalParameters('strength', 'compound');
      expect(compound.targetSets).toBe(4);
      expect(compound.targetReps).toBe('4-6');
      expect(compound.restPeriodSeconds).toBe(180);

      const isolation = getGoalParameters('strength', 'isolation');
      expect(isolation.targetSets).toBe(3);
      expect(isolation.targetReps).toBe('6-8');
      expect(isolation.restPeriodSeconds).toBe(120);
    });

    it('returns hypertrophy goal parameters (default)', () => {
      const compound = getGoalParameters('hypertrophy', 'compound');
      expect(compound.targetSets).toBe(4);
      expect(compound.targetReps).toBe('8-10');

      const isolation = getGoalParameters(null, 'isolation');
      expect(isolation.targetSets).toBe(3);
      expect(isolation.targetReps).toBe('10-12');
    });

    it('returns endurance / fat loss goal parameters', () => {
      const params = getGoalParameters('endurance', 'compound');
      expect(params.targetReps).toBe('12-15');
      expect(params.restPeriodSeconds).toBe(60);
    });
  });

  describe('generateWorkoutFromTemplate', () => {
    it('generates UPPER_1 workout with matching catalog exercises', () => {
      const workout = generateWorkoutFromTemplate({
        templateKey: 'UPPER_1',
        catalog: mockCatalog,
        fitnessGoal: 'hypertrophy'
      });

      expect(workout.templateKey).toBe('UPPER_1');
      expect(workout.split).toBe('UPPER_LOWER');
      expect(workout.exercises.length).toBeGreaterThan(0);

      const exerciseNames = workout.exercises.map((e) => e.name);
      expect(exerciseNames).toContain('Barbell Bench Press');
      expect(exerciseNames).toContain('Barbell Row');
      expect(exerciseNames).toContain('Overhead Press');
    });

    it('generates UPPER_2 workout with vertical and incline exercises', () => {
      const workout = generateWorkoutFromTemplate({
        templateKey: 'UPPER_2',
        catalog: mockCatalog,
        fitnessGoal: 'hypertrophy'
      });

      expect(workout.templateKey).toBe('UPPER_2');
      const exerciseNames = workout.exercises.map((e) => e.name);
      expect(exerciseNames).toContain('Incline Barbell Bench Press');
      expect(exerciseNames).toContain('Pull-Up');
    });

    it('generates LOWER_1 workout with quad & squat focus', () => {
      const workout = generateWorkoutFromTemplate({
        templateKey: 'LOWER_1',
        catalog: mockCatalog,
        fitnessGoal: 'strength'
      });

      expect(workout.templateKey).toBe('LOWER_1');
      const exerciseNames = workout.exercises.map((e) => e.name);
      expect(exerciseNames).toContain('Back Squat');
      expect(workout.exercises[0].targetReps).toBe('4-6');
    });

    it('generates LOWER_2 workout with deadlift & posterior chain focus', () => {
      const workout = generateWorkoutFromTemplate({
        templateKey: 'LOWER_2',
        catalog: mockCatalog,
        fitnessGoal: 'hypertrophy'
      });

      expect(workout.templateKey).toBe('LOWER_2');
      const exerciseNames = workout.exercises.map((e) => e.name);
      expect(exerciseNames).toContain('Deadlift');
    });

    it('avoids duplicate exercises within the generated workout', () => {
      const workout = generateWorkoutFromTemplate({
        templateKey: 'UPPER_1',
        catalog: mockCatalog
      });

      const ids = workout.exercises.map((e) => e.exerciseId);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('respects excluded exercise IDs', () => {
      const workout = generateWorkoutFromTemplate({
        templateKey: 'UPPER_1',
        catalog: mockCatalog,
        excludeExerciseIds: ['1'] // Barbell Bench Press
      });

      const exerciseNames = workout.exercises.map((e) => e.name);
      expect(exerciseNames).not.toContain('Barbell Bench Press');
    });

    it('throws error for unknown template key', () => {
      expect(() =>
        generateWorkoutFromTemplate({
          templateKey: 'NON_EXISTENT' as any,
          catalog: mockCatalog
        })
      ).toThrow();
    });
  });

  describe('generateProgramForPreferences', () => {
    it('generates complete program for UPPER_LOWER split with 4 workouts', () => {
      const program = generateProgramForPreferences(
        {
          workoutSplit: 'UPPER_LOWER',
          daysPerWeek: 4,
          fitnessGoal: 'hypertrophy'
        },
        mockCatalog
      );

      expect(program.split).toBe('UPPER_LOWER');
      expect(program.daysPerWeek).toBe(4);
      expect(program.fitnessGoal).toBe('hypertrophy');
      expect(program.workouts).toHaveLength(4);

      const keys = program.workouts.map((w) => w.templateKey);
      expect(keys).toEqual(['UPPER_1', 'UPPER_2', 'LOWER_1', 'LOWER_2']);
    });
  });

  describe('identifyWorkoutTemplateKey', () => {
    const keys = getAvailableTemplatesForSplit('UPPER_LOWER').map((t) => t.key);

    it('identifies key from explicit templateKey property', () => {
      const result = identifyWorkoutTemplateKey(
        { startedAt: new Date(), templateKey: 'UPPER_2' },
        keys
      );
      expect(result).toBe('UPPER_2');
    });

    it('identifies key from workout name or notes text', () => {
      const result = identifyWorkoutTemplateKey(
        { startedAt: new Date(), name: 'Upper Body 1 (Horizontal Focus)', notes: 'Great session' },
        keys
      );
      expect(result).toBe('UPPER_1');
    });

    it('returns null if no template match found', () => {
      const result = identifyWorkoutTemplateKey(
        { startedAt: new Date(), name: 'Random Cardio Session' },
        keys
      );
      expect(result).toBeNull();
    });
  });

  describe('recommendNextWorkout', () => {
    it('recommends UPPER_1 when user has no recent workouts in UPPER_LOWER split', () => {
      const recommendation = recommendNextWorkout({
        preferences: { workoutSplit: 'UPPER_LOWER' },
        recentWorkouts: []
      });

      expect(recommendation.recommendedTemplate.key).toBe('UPPER_1');
      expect(recommendation.rationale).toContain('Recommended starting workout');
      expect(recommendation.availableTemplates).toHaveLength(4);
    });

    it('recommends LOWER_1 after user completes UPPER_1', () => {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const recommendation = recommendNextWorkout({
        preferences: { workoutSplit: 'UPPER_LOWER' },
        recentWorkouts: [
          { startedAt: yesterday, templateKey: 'UPPER_1', name: 'Upper Body 1' }
        ]
      });

      expect(recommendation.recommendedTemplate.key).toBe('LOWER_1');
      expect(recommendation.lastPerformedMap.UPPER_1).toBeDefined();
      expect(recommendation.lastPerformedMap.LOWER_1).toBeNull();
    });

    it('recommends the most overdue workout when all templates have been performed', () => {
      const now = Date.now();
      const day = 24 * 60 * 60 * 1000;

      const recommendation = recommendNextWorkout({
        preferences: { workoutSplit: 'UPPER_LOWER' },
        recentWorkouts: [
          { startedAt: new Date(now - 1 * day), templateKey: 'LOWER_2' },
          { startedAt: new Date(now - 2 * day), templateKey: 'UPPER_2' },
          { startedAt: new Date(now - 4 * day), templateKey: 'LOWER_1' },
          { startedAt: new Date(now - 8 * day), templateKey: 'UPPER_1' } // Oldest!
        ]
      });

      expect(recommendation.recommendedTemplate.key).toBe('UPPER_1');
      expect(recommendation.rationale).toContain('overdue');
    });
  });

  describe('Express Super-Set Mode', () => {
    it('areMuscleGroupsNonCompeting returns correct compatibility', () => {
      expect(areMuscleGroupsNonCompeting('chest', 'back')).toBe(true);
      expect(areMuscleGroupsNonCompeting('biceps', 'triceps')).toBe(true);
      expect(areMuscleGroupsNonCompeting('core', 'legs')).toBe(true);
      expect(areMuscleGroupsNonCompeting('chest', 'chest')).toBe(false);
      expect(areMuscleGroupsNonCompeting('back', 'back')).toBe(false);
    });

    it('getStationForExercise identifies exercise station compatibility', () => {
      expect(getStationForExercise({ equipment: 'cable', name: 'Cable Fly' })).toBe('cable');
      expect(getStationForExercise({ equipment: 'dumbbell', name: 'Dumbbell Curl' })).toBe('dumbbells');
      expect(getStationForExercise({ equipment: 'barbell', name: 'Bench Press' })).toBe('barbell');
      expect(getStationForExercise({ equipment: 'bodyweight', name: 'Pull-Up' })).toBe('bench_bodyweight');
      expect(getStationForExercise({ equipment: 'machine', name: 'Leg Press' })).toBe('machine');
    });

    it('pairExercisesIntoSuperSets pairs non-competing exercises sharing same station', () => {
      const baseWorkout = generateWorkoutFromTemplate({
        templateKey: 'UPPER_1',
        catalog: mockCatalog
      });

      const { superSetGroups } = pairExercisesIntoSuperSets(baseWorkout.exercises, {
        streamlinedRestSeconds: 45
      });

      expect(superSetGroups.length).toBeGreaterThan(0);
      const firstGroup = superSetGroups[0];
      expect(firstGroup.exercises).toHaveLength(2);
      expect(firstGroup.restPeriodSeconds).toBe(45);

      const [ex1, ex2] = firstGroup.exercises;
      expect(areMuscleGroupsNonCompeting(ex1.muscleGroup, ex2.muscleGroup)).toBe(true);
      expect(ex1.superSetGroupId).toBe(firstGroup.id);
      expect(ex2.superSetGroupId).toBe(firstGroup.id);
    });

    it('generateExpressSuperSetWorkout creates full express workout with streamlined rest timers', () => {
      const expressWorkout = generateExpressSuperSetWorkout({
        templateKey: 'UPPER_1',
        catalog: mockCatalog,
        streamlinedRestSeconds: 45
      });

      expect(expressWorkout.isExpressSuperSet).toBe(true);
      expect(expressWorkout.templateName).toContain('Express Super-Set');
      expect(expressWorkout.superSetGroups.length).toBeGreaterThan(0);
      expect(expressWorkout.totalEstimatedMinutes).toBeLessThan(45);

      // Check exercises inside superset groups have streamlined rest time
      const superSetExercise = expressWorkout.superSetGroups[0].exercises[0];
      expect(superSetExercise.restPeriodSeconds).toBe(45);
    });
  });
});
