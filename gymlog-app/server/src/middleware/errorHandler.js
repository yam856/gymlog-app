const AppError = require('../utils/AppError');
const { ERROR_CODES } = require('../../../shared/constants');

/**
 * Centralized error-handling middleware (Phase 0 / P0-3).
 *
 * Guarantees every error response — whether it's an intentional AppError,
 * a Mongoose ValidationError, a Mongoose duplicate-key error, a JWT error,
 * or an unexpected exception — is normalized into:
 *
 *   { error: { message, code } }
 *
 * Must be registered LAST in the Express middleware chain (after all routes).
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let code = err.code || ERROR_CODES.INTERNAL_ERROR;

  // Mongoose validation error -> 400 with a readable, combined message.
  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = ERROR_CODES.VALIDATION_ERROR;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // Mongoose duplicate key error -> 409 conflict.
  if (err.code === 11000) {
    statusCode = 409;
    code = ERROR_CODES.CONFLICT;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with that ${field} already exists`;
  }

  // Invalid Mongo ObjectId cast -> treat as 404 (resource not found).
  if (err.name === 'CastError') {
    statusCode = 404;
    code = ERROR_CODES.NOT_FOUND;
    message = 'Resource not found';
  }

  // Only log unexpected (non-operational) errors loudly; expected AppErrors
  // are part of normal control flow and shouldn't spam logs at error level.
  if (!(err instanceof AppError)) {
    // eslint-disable-next-line no-console
    console.error('[unhandled error]', err);
  }

  res.status(statusCode).json({
    error: {
      message,
      code,
    },
  });
}

module.exports = errorHandler;
