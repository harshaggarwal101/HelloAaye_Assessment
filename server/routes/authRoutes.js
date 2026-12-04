import express from "express";
import {
  changePassword,
  getMe,
  login,
  logout,
  updateProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { loginRateLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.post("/login", loginRateLimiter, login);
router.post("/logout", logout);
router.get("/me", protect, getMe);
router.patch("/profile", protect, updateProfile);
router.patch("/password", protect, changePassword);

export default router;
