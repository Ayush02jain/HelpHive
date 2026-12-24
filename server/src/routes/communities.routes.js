import { Router } from "express";
import { COMMUNITIES } from "../config/communities.js";

const router = Router();

router.get("/", (_req, res) => {
  res.status(200).json({ data: COMMUNITIES });
});

export default router;
