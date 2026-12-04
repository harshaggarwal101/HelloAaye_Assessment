import express from "express";
import {
  createNote,
  deleteNote,
  getNotesForInquiry,
  updateNote,
} from "../controllers/noteController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/inquiry/:inquiryId", getNotesForInquiry);
router.post("/inquiry/:inquiryId", createNote);
router.patch("/:noteId", updateNote);
router.delete("/:noteId", deleteNote);

export default router;
