import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.js";
import {
  validateBody,
  validateObjectId,
  validateQuery,
} from "../middleware/validate.js";
import {
  boardQuerySchema,
  coordinationSchema,
  createErrandSchema,
  editErrandSchema,
  emptyBodySchema,
  mineQuerySchema,
  nearbySearchSchema,
} from "../validators/errand.js";
import { createReviewSchema } from "../validators/review.js";
import {
  acceptErrandHandler,
  cancelErrandHandler,
  confirmErrandHandler,
  createErrandHandler,
  createReviewHandler,
  editErrandHandler,
  getErrandDetailHandler,
  listBoardHandler,
  listMineHandler,
  markDoneHandler,
  releaseErrandHandler,
  searchNearbyHandler,
  updateCoordinationHandler,
} from "../controllers/errand.controller.js";

const router = Router();

const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  keyGenerator: (req) => (req.user ? String(req.user._id) : req.ip),
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.app.locals.env.isTest && !req.headers["x-test-rate-limit"],
  handler: (_req, res) => {
    res.status(429).json({
      error: {
        code: "RATE_LIMITED",
        message: "Too many write requests. Please slow down.",
      },
    });
  },
});

router.use(requireAuth);

// Static routes before parameterized routes
router.get("/", validateQuery(boardQuerySchema), listBoardHandler);
router.post("/search", validateBody(nearbySearchSchema), searchNearbyHandler);
router.get("/mine", validateQuery(mineQuerySchema), listMineHandler);
router.post("/", writeLimiter, validateBody(createErrandSchema), createErrandHandler);

// Parameterized routes
router.get("/:id", validateObjectId("id"), getErrandDetailHandler);
router.patch(
  "/:id",
  writeLimiter,
  validateObjectId("id"),
  validateBody(editErrandSchema),
  editErrandHandler
);
router.post(
  "/:id/accept",
  writeLimiter,
  validateObjectId("id"),
  validateBody(emptyBodySchema),
  acceptErrandHandler
);
router.post(
  "/:id/release",
  writeLimiter,
  validateObjectId("id"),
  validateBody(emptyBodySchema),
  releaseErrandHandler
);
router.post(
  "/:id/mark-done",
  writeLimiter,
  validateObjectId("id"),
  validateBody(emptyBodySchema),
  markDoneHandler
);
router.post(
  "/:id/confirm",
  writeLimiter,
  validateObjectId("id"),
  validateBody(emptyBodySchema),
  confirmErrandHandler
);
router.post(
  "/:id/cancel",
  writeLimiter,
  validateObjectId("id"),
  validateBody(emptyBodySchema),
  cancelErrandHandler
);
router.patch(
  "/:id/coordination",
  writeLimiter,
  validateObjectId("id"),
  validateBody(coordinationSchema),
  updateCoordinationHandler
);
router.post(
  "/:id/review",
  writeLimiter,
  validateObjectId("id"),
  validateBody(createReviewSchema),
  createReviewHandler
);

export default router;
