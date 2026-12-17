import User from "../models/User.js";
import { createToken } from "../services/tokenService.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.trim().toLowerCase() });
  if (existing) throw new AppError("An account with this email already exists", 409);

  const user = await User.create({ name, email, password });
  res.status(201).json({ success: true, data: { token: createToken(user._id), user: user.toPublic() } });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // +password: the hash is hidden by default, so we ask for it explicitly here
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  const passwordOk = user ? await user.comparePassword(password) : false;

  // Same message for "no such email" and "wrong password" so attackers cannot find valid emails
  if (!passwordOk) throw new AppError("Invalid email or password", 401);

  res.json({ success: true, data: { token: createToken(user._id), user: user.toPublic() } });
});
