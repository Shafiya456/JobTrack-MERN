import { AppError } from "../utils/AppError.js";

// 404 for any route that does not exist
export function notFound(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

// Turn known library errors into friendly AppErrors
function normalize(err) {
  if (err instanceof AppError) return err;

  if (err.type === "entity.parse.failed") return new AppError("Request body is not valid JSON", 400);
  if (err.type === "entity.too.large") return new AppError("Request body is too large", 413);

  if (err.name === "ValidationError") { // Mongoose schema validation
    const wrapped = new AppError("Invalid data", 400);
    wrapped.errors = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    return wrapped;
  }
  if (err.name === "CastError") return new AppError("Invalid value for " + err.path, 400);
  if (err.code === 11000) return new AppError("A record with this value already exists", 409);
  return err;
}

// One place that turns every error into a consistent JSON response
export function errorHandler(rawError, _req, res, _next) {
  const err = normalize(rawError);
  const statusCode = err.statusCode || 500;
  if (statusCode === 500) console.error(rawError);

  const body = { success: false, message: statusCode === 500 ? "Internal server error" : err.message };
  if (err.errors) body.errors = err.errors; // per-field messages, used by the forms
  res.status(statusCode).json(body);
}
