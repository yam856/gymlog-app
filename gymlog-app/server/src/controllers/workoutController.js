const Workout = require('../models/Workout');
const Set = require('../models/Set');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const {
  getOwnedWorkoutOrThrow,
  completeWorkout,
  deleteWorkoutCascade,
} = require('../services/workoutService');
const { validateSetInput } = require('../validators/setValidators');
const { WORKOUT_STATUS } = require('../../../shared/constants');

/**
 * GET /api/workouts
 * Lists the current user's workouts, paginated, sorted by startedAt desc.
 */
const listWorkouts = catchAsync(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const [workouts, total] = await Promise.all([
    Workout.find({ user: req.user._id })
      .sort({ startedAt: -1 })
      .skip(skip)
      .limit(limit),
    Workout.countDocuments({ user: req.user._id }),
  ]);

  res.status(200).json({
    workouts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

/**
 * POST /api/workouts
 * Starts a new workout for the current user (status: in_progress).
 */
const createWorkout = catchAsync(async (req, res) => {
  const { title, notes } = req.body;

  const workout = await Workout.create({
    user: req.user._id,
    title,
    notes,
    startedAt: new Date(),
    status: WORKOUT_STATUS.IN_PROGRESS,
  });

  res.status(201).json({ workout });
});

/**
 * GET /api/workouts/:id
 * Returns a single workout (owned by current user) with its sets populated.
 */
const getWorkout = catchAsync(async (req, res) => {
  const workout = await getOwnedWorkoutOrThrow(req.params.id, req.user._id);

  const sets = await Set.find({ workout: workout._id })
    .populate('exercise')
    .sort({ setNumber: 1 });

  res.status(200).json({ workout, sets });
});

/**
 * PATCH /api/workouts/:id
 * Updates workout metadata (title/notes) and/or marks it completed when
 * `status: "completed"` is passed in the body.
 */
const updateWorkout = catchAsync(async (req, res) => {
  const workout = await getOwnedWorkoutOrThrow(req.params.id, req.user._id);

  const { title, notes, status } = req.body;

  if (title !== undefined) workout.title = title;
  if (notes !== undefined) workout.notes = notes;

  if (status === WORKOUT_STATUS.COMPLETED && workout.status !== WORKOUT_STATUS.COMPLETED) {
    await completeWorkout(workout);
  } else {
    await workout.save();
  }

  res.status(200).json({ workout });
});

/**
 * DELETE /api/workouts/:id
 * Deletes a workout owned by the current user and cascades to delete
 * all of its sets (Phase 1 / P1-3).
 */
const deleteWorkout = catchAsync(async (req, res) => {
  await getOwnedWorkoutOrThrow(req.params.id, req.user._id);
  await deleteWorkoutCascade(req.params.id);
  res.status(204).send();
});

/**
 * POST /api/workouts/:id/sets
 * Adds a new set to a workout. Rejects negative reps/weight and any
 * other invalid input with a 400 before touching the database
 * (Phase 3 / P3-5).
 */
const addSet = catchAsync(async (req, res) => {
  const workout = await getOwnedWorkoutOrThrow(req.params.id, req.user._id);

  const errors = validateSetInput(req.body);
  if (errors.length > 0) {
    throw AppError.badRequest(errors.join(', '));
  }

  const { exercise, reps, weight, unit, rpe, notes } = req.body;

  // Auto-increment setNumber per exercise within this workout.
  const lastSet = await Set.findOne({ workout: workout._id, exercise })
    .sort({ setNumber: -1 })
    .select('setNumber');
  const setNumber = lastSet ? lastSet.setNumber + 1 : 1;

  const set = await Set.create({
    workout: workout._id,
    exercise,
    setNumber,
    reps,
    weight,
    unit,
    rpe,
    notes,
  });

  res.status(201).json({ set });
});

/**
 * PATCH /api/workouts/:workoutId/sets/:setId
 * Edits an existing set. Partial validation allows updating only a
 * subset of fields (e.g., just reps).
 */
const updateSet = catchAsync(async (req, res) => {
  const workout = await getOwnedWorkoutOrThrow(req.params.workoutId, req.user._id);

  const set = await Set.findOne({ _id: req.params.setId, workout: workout._id });
  if (!set) {
    throw AppError.notFound('Set not found on this workout');
  }

  const errors = validateSetInput(req.body, { partial: true });
  if (errors.length > 0) {
    throw AppError.badRequest(errors.join(', '));
  }

  const editableFields = ['reps', 'weight', 'unit', 'rpe', 'notes', 'exercise'];
  editableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      set[field] = req.body[field];
    }
  });

  await set.save();
  res.status(200).json({ set });
});

/**
 * DELETE /api/workouts/:workoutId/sets/:setId
 * Removes a single set from a workout.
 */
const deleteSet = catchAsync(async (req, res) => {
  const workout = await getOwnedWorkoutOrThrow(req.params.workoutId, req.user._id);

  const set = await Set.findOneAndDelete({ _id: req.params.setId, workout: workout._id });
  if (!set) {
    throw AppError.notFound('Set not found on this workout');
  }

  res.status(204).send();
});

module.exports = {
  listWorkouts,
  createWorkout,
  getWorkout,
  updateWorkout,
  deleteWorkout,
  addSet,
  updateSet,
  deleteSet,
};
