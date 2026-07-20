const mongoose = require('mongoose');
const { WEIGHT_UNITS, VALIDATION } = require('../../../shared/constants');

const { Schema } = mongoose;

const setSchema = new Schema(
  {
    workout: {
      type: Schema.Types.ObjectId,
      ref: 'Workout',
      required: true,
      index: true,
    },
    exercise: {
      type: Schema.Types.ObjectId,
      ref: 'Exercise',
      required: [true, 'Exercise reference is required'],
    },
    setNumber: {
      type: Number,
      required: true,
      min: [1, 'setNumber must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'setNumber must be an integer',
      },
    },
    reps: {
      type: Number,
      required: [true, 'Reps is required'],
      min: [VALIDATION.SET.MIN_REPS, 'Reps cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Reps must be an integer',
      },
    },
    weight: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [VALIDATION.SET.MIN_WEIGHT, 'Weight cannot be negative'],
    },
    unit: {
      type: String,
      enum: WEIGHT_UNITS,
      default: 'kg',
    },
    rpe: {
      type: Number,
      min: [VALIDATION.SET.MIN_RPE, `RPE must be >= ${VALIDATION.SET.MIN_RPE}`],
      max: [VALIDATION.SET.MAX_RPE, `RPE must be <= ${VALIDATION.SET.MAX_RPE}`],
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: VALIDATION.SET.MAX_NOTES_LENGTH,
      default: '',
    },
  },
  { timestamps: true }
);

setSchema.index({ workout: 1, exercise: 1, setNumber: 1 });

module.exports = mongoose.model('Set', setSchema);
