import { Router } from "express";
import { login, register } from "../controllers/authController.js";
import { validate } from "../middleware/validate.js";
import { validateLogin, validateRegister } from "../utils/validators.js";

const router = Router();
router.post("/register", validate(validateRegister), register);
router.post("/login", validate(validateLogin), login);
export default router;
