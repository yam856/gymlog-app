const { ERROR_CODES } = require('../../../shared/constants');

/**
 * Catches requests to unknown routes and forwards a consistent 404 shape,
 * rather than falling through to Express's default HTML error page.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      message: `Route not found: ${req.method} ${req.originalUrl}`,
      code: ERROR_CODES.NOT_FOUND,
    },
  });
}

module.exports = notFoundHandler;
