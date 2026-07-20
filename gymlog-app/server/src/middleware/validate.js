const AppError = require('../utils/AppError');

/**
 * Generic request validation middleware factory.
 *
 * Accepts a validator function `(body) => string[]` that returns an array
 * of human-readable error messages (empty array = valid). Keeps controllers
 * free of repetitive manual validation blocks and produces the same 400
 * error shape as every other validation failure in the app.
 *
 * Example:
 *   router.post('/sets', validate(validateSetInput), catchAsync(createSet));
 */
function validate(validatorFn) {
  return function validationMiddleware(req, res, next) {
    const errors = validatorFn(req.body) || [];
    if (errors.length > 0) {
      return next(AppError.badRequest(errors.join(', ')));
    }
    return next();
  };
}

module.exports = validate;
