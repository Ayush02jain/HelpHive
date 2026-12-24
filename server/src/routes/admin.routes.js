import { Router } from "express";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import {
  validateBody,
  validateObjectId,
  validateQuery,
} from "../middleware/validate.js";
import {
  adminCancelSchema,
  adminListQuerySchema,
} from "../validators/errand.js";
import {
  adminCancelErrandHandler,
  adminListErrandsHandler,
} from "../controllers/admin.controller.js";

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/errands", validateQuery(adminListQuerySchema), adminListErrandsHandler);
router.post(
  "/errands/:id/cancel",
  validateObjectId("id"),
  validateBody(adminCancelSchema),
  adminCancelErrandHandler
);

export default router;
