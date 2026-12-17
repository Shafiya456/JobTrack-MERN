import { Router } from "express";
import { changePassword, getProfile, updateProfile } from "../controllers/profileController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { validatePasswordChange, validateProfile } from "../utils/validators.js";

const router = Router();
router.use(protect); // every profile route needs a logged-in user
router.get("/", getProfile);
router.put("/", validate(validateProfile), updateProfile);
router.put("/password", validate(validatePasswordChange), changePassword);
export default router;
