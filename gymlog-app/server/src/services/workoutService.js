const Workout = require('../models/Workout');
const Set = require('../models/Set');
const AppError = require('../utils/AppError');
const { WORKOUT_STATUS } = require('../../../shared/constants');

/**
 * Service layer for Workout business logic, kept separate from the
 * controller so it can be unit-tested independently of Express req/res,
 * and reused by the dashboard aggregation logic.
 */

/**
 * Fetches a workout by id, ensuring it belongs to the given user.
 * Throws 404 if missing, 403 if it exists but belongs to someone else.
 */
async function getOwnedWorkoutOrThrow(workoutId, userId) {
  const workout = await Workout.findById(workoutId);
  if (!workout) {
    throw AppError.notFound('Workout not found');
  }
  if (workout.user.toString() !== userId.toString()) {
    throw AppError.forbidden('This workout does not belong to you');
  }
  return workout;
}

/**
 * Marks a workout as completed, stamping `completedAt`.
 * Idempotent-ish: re-completing an already-completed workout simply
 * updates the timestamp rather than throwing, to keep the API forgiving.
 */
async function completeWorkout(workout) {
  workout.status = WORKOUT_STATUS.COMPLETED;
  workout.completedAt = new Date();
  await workout.save();
  return workout;
}

/**
 * Computes total training volume (sum of reps * weight across all sets)
 * for a given workout. Used by the dashboard weekly volume trend and unit
 * tested directly for correctness (Phase 5 / P5-1 business-logic coverage).
 */
function calculateWorkoutVolume(sets = []) {
  return sets.reduce((total, set) => total + set.reps * set.weight, 0);
}

/**
 * Deletes a workout and cascades to remove all of its sets. Uses
 * findOneAndDelete so the Workout model's pre-hook (see Workout.js)
 * performs the cascading delete of related Set documents.
 */
async function deleteWorkoutCascade(workoutId) {
  await Workout.findOneAndDelete({ _id: workoutId });
  // Defensive cleanup in case the pre-hook path wasn't triggered
  // (e.g., future refactor bypasses findOneAndDelete).
  await Set.deleteMany({ workout: workoutId });
}

module.exports = {
  getOwnedWorkoutOrThrow,
  completeWorkout,
  calculateWorkoutVolume,
  deleteWorkoutCascade,
};
