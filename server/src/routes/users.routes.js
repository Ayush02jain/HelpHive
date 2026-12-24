import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validateBody, validateObjectId } from "../middleware/validate.js";
import { updateMeSchema } from "../validators/auth.js";
import {
  getUserProfileHandler,
  updateMeHandler,
} from "../controllers/user.controller.js";

const router = Router();

router.use(requireAuth);

router.patch("/me", validateBody(updateMeSchema), updateMeHandler);
router.get("/:id", validateObjectId("id"), getUserProfileHandler);

export default router;
