import express from "express";
import {
  createSavedView,
  deleteSavedView,
  getSavedViews,
} from "../controllers/savedViewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getSavedViews);
router.post("/", createSavedView);
router.delete("/:id", deleteSavedView);

export default router;
