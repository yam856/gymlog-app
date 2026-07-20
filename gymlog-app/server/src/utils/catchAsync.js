/**
 * Wraps an async Express route/controller handler so any rejected promise
 * or thrown error is forwarded to next(err) automatically, removing the
 * need for repetitive try/catch blocks in every controller.
 *
 * Usage:
 *   router.get('/', catchAsync(async (req, res) => { ... }));
 */
function catchAsync(fn) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = catchAsync;
