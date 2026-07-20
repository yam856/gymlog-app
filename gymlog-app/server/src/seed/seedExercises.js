require('dotenv').config();
const mongoose = require('mongoose');
const Exercise = require('../models/Exercise');
const { connectDB, disconnectDB } = require('../config/db');

/**
 * Seeds the global exercise library (createdBy: null).
 * Run with: npm run seed --workspace=server
 * Idempotent: uses upsert so re-running does not create duplicates.
 */
const GLOBAL_EXERCISES = [
  { name: 'Barbell Back Squat', muscleGroup: 'legs', equipment: 'barbell' },
  { name: 'Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell' },
  { name: 'Deadlift', muscleGroup: 'back', equipment: 'barbell' },
  { name: 'Overhead Press', muscleGroup: 'shoulders', equipment: 'barbell' },
  { name: 'Pull-Up', muscleGroup: 'back', equipment: 'bodyweight' },
  { name: 'Dumbbell Row', muscleGroup: 'back', equipment: 'dumbbell' },
  { name: 'Dumbbell Bicep Curl', muscleGroup: 'arms', equipment: 'dumbbell' },
  { name: 'Tricep Pushdown', muscleGroup: 'arms', equipment: 'cable' },
  { name: 'Leg Press', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Plank', muscleGroup: 'core', equipment: 'bodyweight' },
  { name: 'Kettlebell Swing', muscleGroup: 'full_body', equipment: 'kettlebell' },
  { name: 'Treadmill Run', muscleGroup: 'cardio', equipment: 'other' },
];

async function seed() {
  await connectDB();

  const results = await Promise.all(
    GLOBAL_EXERCISES.map((ex) =>
      Exercise.findOneAndUpdate(
        { name: ex.name, createdBy: null },
        { $set: ex },
        { upsert: true, new: true }
      )
    )
  );

  // eslint-disable-next-line no-console
  console.log(`[seed] Upserted ${results.length} global exercises.`);

  await disconnectDB();
  await mongoose.connection.close();
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('[seed] Failed:', err);
    process.exit(1);
  });
