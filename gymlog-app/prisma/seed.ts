/**
 * Phase 1.1 — Exercise Catalog seed script.
 *
 * Idempotent: uses `upsert` keyed on the unique `name` field so re-running
 * this script never creates duplicates.
 *
 * Usage: npm run prisma:seed
 */
import { PrismaClient, MuscleGroup, EquipmentType } from '@prisma/client';

const prisma = new PrismaClient();

interface SeedExercise {
  name: string;
  description: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  category: 'compound' | 'isolation';
}

const exercises: SeedExercise[] = [
  // Chest
  { name: 'Barbell Bench Press', description: 'Flat barbell press targeting the chest.', muscleGroup: 'chest', equipment: 'barbell', category: 'compound' },
  { name: 'Incline Barbell Bench Press', description: 'Incline press emphasizing upper chest.', muscleGroup: 'chest', equipment: 'barbell', category: 'compound' },
  { name: 'Dumbbell Bench Press', description: 'Flat dumbbell press for chest.', muscleGroup: 'chest', equipment: 'dumbbell', category: 'compound' },
  { name: 'Dumbbell Fly', description: 'Isolation fly movement for chest.', muscleGroup: 'chest', equipment: 'dumbbell', category: 'isolation' },
  { name: 'Cable Chest Fly', description: 'Cable crossover for chest isolation.', muscleGroup: 'chest', equipment: 'cable', category: 'isolation' },
  { name: 'Push-Up', description: 'Bodyweight horizontal push movement.', muscleGroup: 'chest', equipment: 'bodyweight', category: 'compound' },
  { name: 'Machine Chest Press', description: 'Guided chest press machine.', muscleGroup: 'chest', equipment: 'machine', category: 'compound' },

  // Back
  { name: 'Deadlift', description: 'Hip-hinge posterior chain compound lift.', muscleGroup: 'back', equipment: 'barbell', category: 'compound' },
  { name: 'Barbell Row', description: 'Bent-over row for back thickness.', muscleGroup: 'back', equipment: 'barbell', category: 'compound' },
  { name: 'Pull-Up', description: 'Bodyweight vertical pull.', muscleGroup: 'back', equipment: 'bodyweight', category: 'compound' },
  { name: 'Lat Pulldown', description: 'Cable machine vertical pull.', muscleGroup: 'back', equipment: 'cable', category: 'compound' },
  { name: 'Seated Cable Row', description: 'Horizontal cable row for back.', muscleGroup: 'back', equipment: 'cable', category: 'compound' },
  { name: 'Dumbbell Row', description: 'Single-arm supported row.', muscleGroup: 'back', equipment: 'dumbbell', category: 'compound' },
  { name: 'T-Bar Row', description: 'Machine/barbell row variant.', muscleGroup: 'back', equipment: 'machine', category: 'compound' },

  // Shoulders
  { name: 'Overhead Press', description: 'Standing barbell shoulder press.', muscleGroup: 'shoulders', equipment: 'barbell', category: 'compound' },
  { name: 'Dumbbell Shoulder Press', description: 'Seated or standing dumbbell press.', muscleGroup: 'shoulders', equipment: 'dumbbell', category: 'compound' },
  { name: 'Lateral Raise', description: 'Isolation for medial deltoid.', muscleGroup: 'shoulders', equipment: 'dumbbell', category: 'isolation' },
  { name: 'Face Pull', description: 'Cable pull for rear delts/rotator cuff.', muscleGroup: 'shoulders', equipment: 'cable', category: 'isolation' },
  { name: 'Arnold Press', description: 'Rotational dumbbell shoulder press.', muscleGroup: 'shoulders', equipment: 'dumbbell', category: 'compound' },
  { name: 'Machine Shoulder Press', description: 'Guided shoulder press machine.', muscleGroup: 'shoulders', equipment: 'machine', category: 'compound' },

  // Biceps
  { name: 'Barbell Curl', description: 'Standing barbell bicep curl.', muscleGroup: 'biceps', equipment: 'barbell', category: 'isolation' },
  { name: 'Dumbbell Curl', description: 'Alternating or simultaneous dumbbell curl.', muscleGroup: 'biceps', equipment: 'dumbbell', category: 'isolation' },
  { name: 'Hammer Curl', description: 'Neutral-grip dumbbell curl.', muscleGroup: 'biceps', equipment: 'dumbbell', category: 'isolation' },
  { name: 'Cable Curl', description: 'Cable bicep isolation curl.', muscleGroup: 'biceps', equipment: 'cable', category: 'isolation' },
  { name: 'Preacher Curl', description: 'Supported bicep isolation curl.', muscleGroup: 'biceps', equipment: 'machine', category: 'isolation' },

  // Triceps
  { name: 'Triceps Pushdown', description: 'Cable triceps isolation.', muscleGroup: 'triceps', equipment: 'cable', category: 'isolation' },
  { name: 'Skull Crusher', description: 'Lying barbell/dumbbell triceps extension.', muscleGroup: 'triceps', equipment: 'barbell', category: 'isolation' },
  { name: 'Overhead Triceps Extension', description: 'Dumbbell overhead extension.', muscleGroup: 'triceps', equipment: 'dumbbell', category: 'isolation' },
  { name: 'Dips', description: 'Bodyweight triceps/chest compound.', muscleGroup: 'triceps', equipment: 'bodyweight', category: 'compound' },
  { name: 'Close-Grip Bench Press', description: 'Triceps-focused bench press.', muscleGroup: 'triceps', equipment: 'barbell', category: 'compound' },

  // Legs
  { name: 'Back Squat', description: 'Barbell squat, primary lower-body compound.', muscleGroup: 'legs', equipment: 'barbell', category: 'compound' },
  { name: 'Front Squat', description: 'Barbell squat with anterior load.', muscleGroup: 'legs', equipment: 'barbell', category: 'compound' },
  { name: 'Leg Press', description: 'Machine-based quad-dominant press.', muscleGroup: 'legs', equipment: 'machine', category: 'compound' },
  { name: 'Romanian Deadlift', description: 'Hip-hinge hamstring focus.', muscleGroup: 'legs', equipment: 'barbell', category: 'compound' },
  { name: 'Leg Extension', description: 'Isolation quad machine.', muscleGroup: 'legs', equipment: 'machine', category: 'isolation' },
  { name: 'Leg Curl', description: 'Isolation hamstring machine.', muscleGroup: 'legs', equipment: 'machine', category: 'isolation' },
  { name: 'Walking Lunge', description: 'Dumbbell/bodyweight unilateral lunge.', muscleGroup: 'legs', equipment: 'dumbbell', category: 'compound' },
  { name: 'Bulgarian Split Squat', description: 'Rear-foot-elevated split squat.', muscleGroup: 'legs', equipment: 'dumbbell', category: 'compound' },
  { name: 'Calf Raise', description: 'Isolation calf exercise.', muscleGroup: 'legs', equipment: 'machine', category: 'isolation' },

  // Glutes
  { name: 'Hip Thrust', description: 'Barbell glute-focused hip extension.', muscleGroup: 'glutes', equipment: 'barbell', category: 'compound' },
  { name: 'Cable Kickback', description: 'Isolation glute cable kickback.', muscleGroup: 'glutes', equipment: 'cable', category: 'isolation' },
  { name: 'Glute Bridge', description: 'Bodyweight glute bridge.', muscleGroup: 'glutes', equipment: 'bodyweight', category: 'isolation' },

  // Core
  { name: 'Plank', description: 'Isometric core stability hold.', muscleGroup: 'core', equipment: 'bodyweight', category: 'isolation' },
  { name: 'Hanging Leg Raise', description: 'Bodyweight lower-ab isolation.', muscleGroup: 'core', equipment: 'bodyweight', category: 'isolation' },
  { name: 'Cable Crunch', description: 'Cable ab isolation.', muscleGroup: 'core', equipment: 'cable', category: 'isolation' },
  { name: 'Russian Twist', description: 'Rotational core exercise.', muscleGroup: 'core', equipment: 'bodyweight', category: 'isolation' },
  { name: 'Ab Wheel Rollout', description: 'Core stability rollout.', muscleGroup: 'core', equipment: 'other', category: 'isolation' },

  // Cardio
  { name: 'Treadmill Run', description: 'Steady-state or interval running.', muscleGroup: 'cardio', equipment: 'machine', category: 'compound' },
  { name: 'Rowing Machine', description: 'Full-body cardio rowing.', muscleGroup: 'cardio', equipment: 'machine', category: 'compound' },
  { name: 'Jump Rope', description: 'Bodyweight cardio conditioning.', muscleGroup: 'cardio', equipment: 'bodyweight', category: 'compound' },
  { name: 'Assault Bike', description: 'High-intensity cardio bike.', muscleGroup: 'cardio', equipment: 'machine', category: 'compound' },

  // Full body
  { name: 'Kettlebell Swing', description: 'Explosive hip-hinge full-body movement.', muscleGroup: 'full_body', equipment: 'kettlebell', category: 'compound' },
  { name: 'Clean and Press', description: 'Olympic-style full-body compound lift.', muscleGroup: 'full_body', equipment: 'barbell', category: 'compound' },
  { name: 'Thruster', description: 'Squat-to-press full-body compound.', muscleGroup: 'full_body', equipment: 'barbell', category: 'compound' },
  { name: 'Burpee', description: 'Bodyweight full-body conditioning movement.', muscleGroup: 'full_body', equipment: 'bodyweight', category: 'compound' }
];

async function main(): Promise<void> {
  console.log(`Seeding ${exercises.length} exercises...`);

  for (const exercise of exercises) {
    await prisma.exerciseCatalog.upsert({
      where: { name: exercise.name },
      update: {
        description: exercise.description,
        muscleGroup: exercise.muscleGroup,
        equipment: exercise.equipment,
        category: exercise.category
      },
      create: exercise
    });
  }

  console.log('Seed complete.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
