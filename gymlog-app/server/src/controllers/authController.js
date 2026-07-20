const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const {
  signAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  verifyAccessToken,
} = require('../utils/tokens');
const jwt = require('jsonwebtoken');

/**
 * POST /api/auth/register
 * Creates a new user, hashes their password, and issues an access +
 * refresh token pair immediately (auto-login on registration).
 */
const register = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw AppError.conflict('An account with this email already exists');
  }

  const passwordHash = await User.hashPassword(password);
  const { token: refreshToken, hash: refreshHash } = generateRefreshToken();

  const user = await User.create({
    name,
    email,
    passwordHash,
    refreshTokens: [refreshHash],
  });

  const accessToken = signAccessToken(user);

  res.status(201).json({
    user,
    accessToken,
    refreshToken,
  });
});

/**
 * POST /api/auth/login
 * Verifies credentials and issues a new access + refresh token pair.
 * The new refresh token is appended to the user's valid token list,
 * supporting multiple concurrent device sessions.
 */
const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+passwordHash +refreshTokens'
  );

  if (!user) {
    throw AppError.unauthorized('Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw AppError.unauthorized('Invalid email or password');
  }

  const { token: refreshToken, hash: refreshHash } = generateRefreshToken();
  user.refreshTokens.push(refreshHash);
  await user.save();

  const accessToken = signAccessToken(user);

  res.status(200).json({
    user,
    accessToken,
    refreshToken,
  });
});

/**
 * POST /api/auth/refresh
 * Exchanges a valid, non-revoked refresh token for a new access token
 * (and rotates the refresh token for added security).
 */
const refresh = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw AppError.unauthorized('Refresh token is required');
  }

  const incomingHash = hashRefreshToken(refreshToken);
  const user = await User.findOne({ refreshTokens: incomingHash }).select('+refreshTokens');

  if (!user) {
    throw AppError.unauthorized('Refresh token is invalid, expired, or revoked');
  }

  // Rotate: remove the used token, issue a brand new one.
  user.refreshTokens = user.refreshTokens.filter((h) => h !== incomingHash);
  const { token: newRefreshToken, hash: newHash } = generateRefreshToken();
  user.refreshTokens.push(newHash);
  await user.save();

  const accessToken = signAccessToken(user);

  res.status(200).json({
    accessToken,
    refreshToken: newRefreshToken,
  });
});

/**
 * POST /api/auth/logout
 * Invalidates the provided refresh token server-side so it can never be
 * exchanged again, even if it hasn't expired yet (Phase 2 / P2-5).
 */
const logout = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    const incomingHash = hashRefreshToken(refreshToken);
    await User.updateOne(
      { _id: req.user._id },
      { $pull: { refreshTokens: incomingHash } }
    );
  }

  res.status(204).send();
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
const getMe = catchAsync(async (req, res) => {
  res.status(200).json({ user: req.user });
});

module.exports = { register, login, refresh, logout, getMe };
