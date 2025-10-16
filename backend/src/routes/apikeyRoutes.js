import express from "express";
import { protect, apiKeyAuth } from "../middleware/authMiddleware.js";
import { createApiKey, regenerateApiKey, regenerateApiKey1, getMyActiveApiKey } from "../controllers/apikeyController.js";
import { listApiKeys } from "../controllers/apikeyController.js";
const router = express.Router();

router.post("/create", protect, createApiKey);
router.get("/me", protect, getMyActiveApiKey);
router.post("/regenerate", protect, regenerateApiKey1);
router.post("/regenerate/:id", apiKeyAuth, regenerateApiKey);
router.get("/", apiKeyAuth, listApiKeys);
export default router;
