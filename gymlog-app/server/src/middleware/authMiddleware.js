const { verifyAccessToken } = require('../utils/tokens');
const AppError = require('../utils/AppError');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');

/**
 * Protects a route by requiring a valid Bearer access token.
 * On success, attaches `req.user` (Mongoose User document, minus secrets)
 * so downstream controllers can scope all queries by ownership.
 *
 * This middleware MUST be applied to every route that reads/writes
 * user-owned data (workouts, sets, custom exercises) — see Phase 0 / P0-4.
 */
const requireAuth = catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw AppError.unauthorized('Missing or malformed Authorization header');
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw AppError.unauthorized('Access token expired');
    }
    throw AppError.unauthorized('Invalid access token');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw AppError.unauthorized('User no longer exists');
  }

  req.user = user;
  next();
});

module.exports = { requireAuth };
