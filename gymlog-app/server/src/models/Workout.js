const mongoose = require('mongoose');
const { WORKOUT_STATUS, VALIDATION } = require('../../../shared/constants');

const { Schema } = mongoose;

const workoutSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    status: {
      type: String,
      enum: Object.values(WORKOUT_STATUS),
      default: WORKOUT_STATUS.IN_PROGRESS,
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: VALIDATION.WORKOUT.MAX_NOTES_LENGTH,
      default: '',
    },
  },
  { timestamps: true }
);

// Default the title if none was provided, based on startedAt.
workoutSchema.pre('validate', function assignDefaultTitle(next) {
  if (!this.title) {
    const dateStr = (this.startedAt || new Date()).toLocaleDateString();
    this.title = `Workout on ${dateStr}`;
  }
  next();
});

/**
 * Cascading delete: whenever a Workout is removed via
 * findOneAndDelete/findByIdAndDelete, remove all of its Sets too, so no
 * orphaned Set documents remain (Phase 1 / P1-3).
 */
workoutSchema.pre('findOneAndDelete', async function cascadeDeleteSets(next) {
  try {
    const workout = await this.model.findOne(this.getQuery());
    if (workout) {
      const Set = mongoose.model('Set');
      await Set.deleteMany({ workout: workout._id });
    }
    next();
  } catch (err) {
    next(err);
  }
});

workoutSchema.index({ user: 1, startedAt: -1 });

module.exports = mongoose.model('Workout', workoutSchema);
