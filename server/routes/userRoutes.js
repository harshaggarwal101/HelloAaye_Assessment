import express from "express";
import {
  createUser,
  getTeamMembers,
  listUsers,
  updateUser,
} from "../controllers/authController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/team", getTeamMembers);
router.get("/", authorize("super_admin", "admin"), listUsers);
router.post("/", authorize("super_admin"), createUser);
router.patch("/:id", authorize("super_admin"), updateUser);

export default router;
