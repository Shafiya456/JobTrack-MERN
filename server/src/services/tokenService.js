import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

// The token only stores the user id. It is signed, so it cannot be changed without the secret.
export function createToken(userId) {
  return jwt.sign({ id: userId.toString() }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}
