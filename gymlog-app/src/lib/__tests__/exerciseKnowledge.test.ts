import {
  AUTHORED_GUIDE_COUNT,
  composeGenericGuide,
  getFormGuide,
  hasAuthoredGuide
} from '../exerciseKnowledge';

/**
 * Mirrors the exercise names in prisma/seed.ts. Kept as a literal list here
 * because seed.ts instantiates PrismaClient at module scope and cannot be
 * imported into a jsdom test. If a seed exercise is added, this list and the
 * knowledge base must both be updated — which is exactly the regression this
 * test is guarding.
 */
const SEEDED_EXERCISE_NAMES = [
  'Barbell Bench Press',
  'Incline Barbell Bench Press',
  'Dumbbell Bench Press',
  'Dumbbell Fly',
  'Cable Chest Fly',
  'Push-Up',
  'Machine Chest Press',
  'Deadlift',
  'Barbell Row',
  'Pull-Up',
  'Lat Pulldown',
  'Seated Cable Row',
  'Dumbbell Row',
  'T-Bar Row',
  'Overhead Press',
  'Dumbbell Shoulder Press',
  'Lateral Raise',
  'Face Pull',
  'Arnold Press',
  'Machine Shoulder Press',
  'Barbell Curl',
  'Dumbbell Curl',
  'Hammer Curl',
  'Cable Curl',
  'Preacher Curl',
  'Triceps Pushdown',
  'Skull Crusher',
  'Overhead Triceps Extension',
  'Dips',
  'Close-Grip Bench Press',
  'Back Squat',
  'Front Squat',
  'Leg Press',
  'Romanian Deadlift',
  'Leg Extension',
  'Leg Curl',
  'Walking Lunge',
  'Bulgarian Split Squat',
  'Calf Raise',
  'Hip Thrust',
  'Cable Kickback',
  'Glute Bridge',
  'Plank',
  'Hanging Leg Raise',
  'Cable Crunch',
  'Russian Twist',
  'Ab Wheel Rollout',
  'Treadmill Run',
  'Rowing Machine',
  'Jump Rope',
  'Assault Bike',
  'Kettlebell Swing',
  'Clean and Press',
  'Thruster',
  'Burpee'
];

describe('exercise knowledge base coverage', () => {
  it('has an authored guide for every seeded exercise', () => {
    const missing = SEEDED_EXERCISE_NAMES.filter((name) => !hasAuthoredGuide(name));
    expect(missing).toEqual([]);
  });

  it('exposes an authored guide per seeded exercise and no orphans', () => {
    expect(AUTHORED_GUIDE_COUNT).toBe(SEEDED_EXERCISE_NAMES.length);
  });

  it.each(SEEDED_EXERCISE_NAMES)('%s has non-empty cues in every section', (name) => {
    const guide = getFormGuide({ name, muscleGroup: 'chest', equipment: 'barbell' });
    expect(guide.isGeneric).toBe(false);
    expect(guide.targetMuscles.primary.length).toBeGreaterThan(0);
    expect(guide.setup.length).toBeGreaterThan(0);
    expect(guide.positioning.length).toBeGreaterThan(0);
    expect(guide.execution.length).toBeGreaterThan(0);
    expect(guide.commonMistakes.length).toBeGreaterThan(0);
  });
});

describe('getFormGuide', () => {
  it('matches names case- and whitespace-insensitively', () => {
    expect(getFormGuide({ name: '  back squat ', muscleGroup: 'legs', equipment: 'barbell' }).isGeneric).toBe(
      false
    );
  });

  it('falls back to a composed guide for unknown exercises', () => {
    const guide = getFormGuide({
      name: 'Landmine Hack Squat 3000',
      muscleGroup: 'legs',
      equipment: 'machine',
      category: 'compound'
    });
    expect(guide.isGeneric).toBe(true);
    expect(guide.targetMuscles.primary).toContain('Quadriceps');
    expect(guide.setup.join(' ')).toMatch(/pivot point/i);
  });
});

describe('composeGenericGuide', () => {
  it('derives execution cues from the movement pattern of the muscle group', () => {
    expect(composeGenericGuide({ muscleGroup: 'chest', equipment: 'cable' }).execution.join(' ')).toMatch(
      /push/i
    );
    expect(composeGenericGuide({ muscleGroup: 'back', equipment: 'cable' }).execution.join(' ')).toMatch(
      /elbow/i
    );
    expect(composeGenericGuide({ muscleGroup: 'core', equipment: 'bodyweight' }).execution.join(' ')).toMatch(
      /ribcage/i
    );
  });

  it('tailors the positioning rule to isolation vs compound work', () => {
    const isolation = composeGenericGuide({
      muscleGroup: 'biceps',
      equipment: 'dumbbell',
      category: 'isolation'
    });
    const compound = composeGenericGuide({
      muscleGroup: 'legs',
      equipment: 'barbell',
      category: 'compound'
    });
    expect(isolation.positioning.join(' ')).toMatch(/only the target joint/i);
    expect(compound.positioning.join(' ')).toMatch(/whole body tight/i);
  });
});
