import express from "express";
import {
  archiveInquiry,
  assignInquiry,
  bulkActionInquiries,
  createInquiry,
  deleteInquiry,
  exportInquiriesCsv,
  getAllInquiries,
  getInquiryById,
  importInquiries,
  restoreInquiry,
  updateInquiry,
  updateInquiryStatus,
  updateInquiryTags,
} from "../controllers/inquiryController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { inquiryRateLimiter } from "../middleware/rateLimiter.js";
import validateInquiry from "../middleware/validateInquiry.js";

const router = express.Router();

// Public inquiry submission endpoint (rate limited + validated + honeypot protected)
router.post("/", inquiryRateLimiter, validateInquiry, createInquiry);

// Protected CRM endpoints
router.get("/export", protect, exportInquiriesCsv);
router.post("/import", protect, authorize("super_admin", "admin"), importInquiries);
router.post("/bulk", protect, bulkActionInquiries);

router.get("/", protect, getAllInquiries);
router.get("/:id", protect, getInquiryById);
router.patch("/:id", protect, updateInquiry);
router.patch("/:id/status", protect, updateInquiryStatus);
router.patch("/:id/assign", protect, authorize("super_admin", "admin"), assignInquiry);
router.patch("/:id/tags", protect, updateInquiryTags);
router.patch("/:id/archive", protect, authorize("super_admin", "admin"), archiveInquiry);
router.patch("/:id/restore", protect, authorize("super_admin", "admin"), restoreInquiry);
router.delete("/:id", protect, authorize("super_admin"), deleteInquiry);

export default router;
