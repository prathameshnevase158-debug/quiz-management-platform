import express from "express";

import {
  getAnalytics,
} from "../controllers/analyticsController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

//////////////////////////////////////////////////////
// Get Analytics
//////////////////////////////////////////////////////

router.get(
  "/",
  protect,
  authorize("ADMIN"),
  getAnalytics
);

export default router;
