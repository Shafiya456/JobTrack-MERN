import { Router } from "express";
import {
  createApplication, deleteApplication, getApplication, listApplications, updateApplication,
} from "../controllers/applicationController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { validateApplication } from "../utils/validators.js";

const router = Router();
router.use(protect); // every application route needs a logged-in user
router.route("/").get(listApplications).post(validate(validateApplication), createApplication);
router.route("/:id").get(getApplication).put(validate(validateApplication), updateApplication).delete(deleteApplication);
export default router;
