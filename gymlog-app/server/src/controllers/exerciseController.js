const Exercise = require('../models/Exercise');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

/**
 * GET /api/exercises
 * Returns the exercise library visible to the current user: all global
 * exercises (createdBy: null) plus any custom exercises they created.
 * Supports optional `search` (name substring, case-insensitive) and
 * `muscleGroup` filters.
 */
const listExercises = catchAsync(async (req, res) => {
  const { search, muscleGroup } = req.query;

  const query = {
    $or: [{ createdBy: null }, { createdBy: req.user._id }],
  };

  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  if (muscleGroup) {
    query.muscleGroup = muscleGroup;
  }

  const exercises = await Exercise.find(query).sort({ name: 1 });
  res.status(200).json({ exercises });
});

/**
 * POST /api/exercises
 * Creates a custom exercise owned by the current user.
 */
const createExercise = catchAsync(async (req, res) => {
  const { name, muscleGroup, equipment } = req.body;

  const exercise = await Exercise.create({
    name,
    muscleGroup,
    equipment,
    createdBy: req.user._id,
  });

  res.status(201).json({ exercise });
});

/**
 * DELETE /api/exercises/:id
 * Allows a user to delete only their own custom exercises. Global
 * (seeded) exercises cannot be deleted through the API.
 */
const deleteExercise = catchAsync(async (req, res) => {
  const exercise = await Exercise.findById(req.params.id);

  if (!exercise) {
    throw AppError.notFound('Exercise not found');
  }

  if (!exercise.createdBy || exercise.createdBy.toString() !== req.user._id.toString()) {
    throw AppError.forbidden('You can only delete exercises you created');
  }

  await exercise.deleteOne();
  res.status(204).send();
});

module.exports = { listExercises, createExercise, deleteExercise };
