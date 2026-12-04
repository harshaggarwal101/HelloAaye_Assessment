import express from "express";
import {
  getHealth,
  getOpenApiSpec,
  getSystemStatus,
} from "../controllers/systemController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/health", getHealth);
router.get("/docs", getOpenApiSpec);
router.get("/system/status", protect, authorize("super_admin", "admin"), getSystemStatus);

export default router;
