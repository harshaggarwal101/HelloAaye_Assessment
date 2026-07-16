import express from "express";

import {
  createInquiry,
  getAllInquiries,
  deleteInquiry,
} from "../controllers/inquiryController.js";

import validateInquiry from "../middleware/validateInquiry.js";

const router = express.Router();

router.post("/", validateInquiry, createInquiry);

router.get("/", getAllInquiries);

router.delete("/:id", deleteInquiry);

export default router;
