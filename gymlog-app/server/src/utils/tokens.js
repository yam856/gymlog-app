const jwt = require('jsonwebtoken');
const crypto = require('crypto');

/**
 * Token utilities implementing the short-lived access token /
 * long-lived refresh token flow (Phase 2 / P2-1).
 *
 * Access tokens are stateless JWTs verified on every request.
 * Refresh tokens are opaque random strings; only their SHA-256 hash is
 * persisted on the User document (`refreshTokens` array), so a stolen
 * database dump does not expose usable refresh tokens, and logout can
 * invalidate them server-side (P2-5).
 */

function signAccessToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  });
}

function generateRefreshToken() {
  const token = crypto.randomBytes(40).toString('hex');
  const hash = hashRefreshToken(token);
  return { token, hash };
}

function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
}

module.exports = {
  signAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  verifyAccessToken,
};
