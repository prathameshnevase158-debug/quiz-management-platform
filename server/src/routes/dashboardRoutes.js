import express from "express";

import { getDashboardStats } from "../controllers/dashboardController.js";
import { getAllAdminAttempts, getAttemptById } from "../controllers/attemptController.js";
import { getAnalytics } from "../controllers/analyticsController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Admin Dashboard
 *   description: Dashboard APIs
 */

/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     summary: Get Dashboard Statistics
 *     tags: [Admin Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard Loaded Successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access Denied
 */

router.get("/analytics", protect, authorize("ADMIN"), getAnalytics);
router.get("/attempts", protect, authorize("ADMIN"), getAllAdminAttempts);
router.get("/attempts/:id", protect, authorize("ADMIN"), getAttemptById);

router.get(
  "/dashboard",
  protect,
  authorize("ADMIN"),
  getDashboardStats
);

export default router;