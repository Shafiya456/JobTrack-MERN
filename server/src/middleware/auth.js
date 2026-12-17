import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Protects a route. Expects the header:  Authorization: Bearer <token>
// On success, req.user is the logged-in user, so controllers always know who is asking.
export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) throw new AppError("Please log in to continue", 401);

  let payload;
  try {
    payload = jwt.verify(header.slice(7), env.jwtSecret);
  } catch {
    throw new AppError("Your session is invalid or has expired. Please log in again", 401);
  }

  const user = await User.findById(payload.id);
  if (!user) throw new AppError("This account no longer exists", 401);

  req.user = user;
  next();
});
