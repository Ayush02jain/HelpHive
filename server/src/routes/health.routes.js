import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/", (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  if (!dbReady) {
    return res.status(503).json({
      error: {
        code: "SERVICE_UNAVAILABLE",
        message: "Database connection is not ready",
      },
    });
  }
  return res.status(200).json({
    data: {
      status: "ok",
      db: "connected",
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
