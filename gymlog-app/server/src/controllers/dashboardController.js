const Workout = require('../models/Workout');
const Set = require('../models/Set');
const catchAsync = require('../utils/catchAsync');
const { calculateWorkoutVolume } = require('../services/workoutService');
const { WORKOUT_STATUS } = require('../../../shared/constants');

/**
 * GET /api/dashboard/summary
 *
 * Returns:
 *  - lastWorkout: the most recently completed workout (or null)
 *  - weeklyVolume: array of { weekStart, totalVolume } for the last 8 weeks,
 *    computed as sum(reps * weight) across all sets in workouts started
 *    that week. Handles the zero-data case gracefully (Phase 4 / P4-3).
 */
const getSummary = catchAsync(async (req, res) => {
  const userId = req.user._id;

  const lastWorkout = await Workout.findOne({
    user: userId,
    status: WORKOUT_STATUS.COMPLETED,
  }).sort({ completedAt: -1 });

  const EIGHT_WEEKS_MS = 8 * 7 * 24 * 60 * 60 * 1000;
  const since = new Date(Date.now() - EIGHT_WEEKS_MS);

  const recentWorkouts = await Workout.find({
    user: userId,
    startedAt: { $gte: since },
  }).select('_id startedAt');

  const workoutIds = recentWorkouts.map((w) => w._id);
  const sets = workoutIds.length
    ? await Set.find({ workout: { $in: workoutIds } }).select('workout reps weight')
    : [];

  const setsByWorkout = sets.reduce((acc, set) => {
    const key = set.workout.toString();
    if (!acc[key]) acc[key] = [];
    acc[key].push(set);
    return acc;
  }, {});

  const weekBuckets = {};
  recentWorkouts.forEach((workout) => {
    const weekStart = getWeekStart(workout.startedAt);
    const key = weekStart.toISOString();
    const workoutSets = setsByWorkout[workout._id.toString()] || [];
    const volume = calculateWorkoutVolume(workoutSets);
    weekBuckets[key] = (weekBuckets[key] || 0) + volume;
  });

  const weeklyVolume = Object.entries(weekBuckets)
    .map(([weekStart, totalVolume]) => ({ weekStart, totalVolume }))
    .sort((a, b) => new Date(a.weekStart) - new Date(b.weekStart));

  res.status(200).json({
    lastWorkout: lastWorkout || null,
    weeklyVolume, // empty array is a valid, well-handled "zero data" response
  });
});

/**
 * Returns the Monday 00:00:00 UTC of the week containing the given date.
 */
function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getUTCDay();
  const diff = (day === 0 ? -6 : 1) - day; // shift Sunday(0) back to previous Monday
  d.setUTCDate(d.getUTCDate() + diff);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

module.exports = { getSummary };
