const mongoose = require('mongoose');
const { MUSCLE_GROUPS, EQUIPMENT_TYPES } = require('../../../shared/constants');

const { Schema } = mongoose;

const exerciseSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Exercise name is required'],
      trim: true,
      maxlength: 100,
    },
    muscleGroup: {
      type: String,
      required: [true, 'Muscle group is required'],
      enum: {
        values: MUSCLE_GROUPS,
        message: '{VALUE} is not a supported muscle group',
      },
    },
    equipment: {
      type: String,
      enum: {
        values: EQUIPMENT_TYPES,
        message: '{VALUE} is not a supported equipment type',
      },
      default: 'other',
    },
    // null => global/seeded exercise available to all users.
    // ObjectId => custom exercise created by that specific user.
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

// Prevent duplicate exercise names within the same scope (global vs per-user).
exerciseSchema.index({ name: 1, createdBy: 1 }, { unique: true });

module.exports = mongoose.model('Exercise', exerciseSchema);
