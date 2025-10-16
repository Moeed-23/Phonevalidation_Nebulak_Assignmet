import express from "express";
import { validateNumber, carrierLookup, bulkValidateNumbers } from "../controllers/validationController.js";
import { apiKeyAuth } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.post("/validate", apiKeyAuth, validateNumber);
router.post("/carrier", apiKeyAuth, carrierLookup);
router.post("/single", validateNumber);
router.post("/bulk", upload.single("file"), bulkValidateNumbers);

export default router;
