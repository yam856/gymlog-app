const { ERROR_CODES } = require('../../../shared/constants');

/**
 * Standard application error used throughout controllers/services.
 * Ensures every thrown, "expected" error carries an HTTP status code
 * and a machine-readable `code`, so the centralized error handler can
 * always respond with a consistent shape:
 *
 *   { error: { message, code } }
 */
class AppError extends Error {
  constructor(message, statusCode = 500, code = ERROR_CODES.INTERNAL_ERROR) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, code = ERROR_CODES.VALIDATION_ERROR) {
    return new AppError(message, 400, code);
  }

  static unauthorized(message = 'Not authenticated', code = ERROR_CODES.UNAUTHORIZED) {
    return new AppError(message, 401, code);
  }

  static forbidden(message = 'Forbidden', code = ERROR_CODES.FORBIDDEN) {
    return new AppError(message, 403, code);
  }

  static notFound(message = 'Resource not found', code = ERROR_CODES.NOT_FOUND) {
    return new AppError(message, 404, code);
  }

  static conflict(message, code = ERROR_CODES.CONFLICT) {
    return new AppError(message, 409, code);
  }
}

module.exports = AppError;
