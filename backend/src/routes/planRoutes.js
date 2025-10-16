import express from "express";
import {
  getMyPlan,
  upgradePlan,
  trackUsage,
} from "../controllers/planController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/me", protect, getMyPlan);
router.post("/upgrade", protect, upgradePlan);
router.post("/track", protect, trackUsage);

export default router;

