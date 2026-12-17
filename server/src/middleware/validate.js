import { AppError } from "../utils/AppError.js";

// Turns a validator function into middleware. If the body is invalid the request
// stops here with a 400 and a list of field errors; the database is never touched.
export const validate = (validator) => (req, _res, next) => {
  const errors = validator(req.body || {});
  if (Object.keys(errors).length > 0) {
    const error = new AppError("Please correct the highlighted fields", 400);
    error.errors = errors;
    return next(error);
  }
  next();
};
