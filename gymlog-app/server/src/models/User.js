const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { VALIDATION } = require('../../../shared/constants');

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [VALIDATION.USER.MAX_NAME_LENGTH, 'Name is too long'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    // Hashed (SHA-256) refresh tokens currently valid for this user.
    // Supports multiple devices/sessions and server-side logout invalidation.
    refreshTokens: {
      type: [String],
      default: [],
      select: false,
    },
  },
  { timestamps: true }
);

/**
 * Instance method: compares a plaintext candidate password against
 * the stored bcrypt hash. Never expose passwordHash directly via API.
 */
userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.passwordHash);
};

/**
 * Static helper to hash a plaintext password with a safe salt round count.
 */
userSchema.statics.hashPassword = async function hashPassword(plainPassword) {
  const SALT_ROUNDS = 12;
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
};

// Ensure sensitive fields never leak in JSON responses.
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.refreshTokens;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
