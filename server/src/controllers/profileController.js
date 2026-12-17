import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// GET /api/profile
export const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toPublic() } });
});

// PUT /api/profile  (name and email)
export const updateProfile = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();

  const taken = await User.findOne({ email, _id: { $ne: req.user._id } });
  if (taken) throw new AppError("This email is already used by another account", 409);

  req.user.name = req.body.name;
  req.user.email = email;
  await req.user.save();
  res.json({ success: true, data: { user: req.user.toPublic() } });
});

// PUT /api/profile/password
export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new AppError("Current password is incorrect", 400);
  }
  user.password = req.body.newPassword; // hashed by the model before saving
  await user.save();
  res.json({ success: true, message: "Password updated" });
});
