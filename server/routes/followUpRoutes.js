import express from "express";
import {
  completeFollowUp,
  createFollowUp,
  deleteFollowUp,
  getFollowUps,
} from "../controllers/followUpController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getFollowUps);
router.post("/", createFollowUp);
router.patch("/:id/complete", completeFollowUp);
router.delete("/:id", deleteFollowUp);

export default router;
