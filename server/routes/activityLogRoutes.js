import express from "express";
import { getActivityLogs } from "../controllers/activityLogController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("super_admin", "admin"));
router.get("/", getActivityLogs);

export default router;
