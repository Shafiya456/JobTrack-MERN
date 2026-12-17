// Express 4 does not catch errors thrown inside async functions.
// This wrapper passes them to the central error handler instead.
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
