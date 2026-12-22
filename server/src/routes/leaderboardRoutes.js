import express from "express";

import {
  getLeaderboard,
  getGlobalLeaderboard,
  generateLeaderboard,
} from "../controllers/leaderboardController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

//////////////////////////////////////////////////////
// Get Leaderboard
//////////////////////////////////////////////////////

router.get("/", protect, getGlobalLeaderboard);

router.get(
  "/quiz/:quizId",
  protect,
  getLeaderboard
);

//////////////////////////////////////////////////////
// Generate / Update Leaderboard
//////////////////////////////////////////////////////

router.post(
  "/quiz/:quizId/generate",
  protect,
  authorize("ADMIN"),
  generateLeaderboard
);

export default router;