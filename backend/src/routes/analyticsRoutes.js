import express from "express";
import { getUsageStats } from "../controllers/analyticsController.js";
import { jwtAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", jwtAuth, getUsageStats);

export default router;
