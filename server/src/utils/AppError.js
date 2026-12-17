// Error with an HTTP status code, so controllers can throw
// `new AppError("Not found", 404)` and the error handler replies correctly.
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}
