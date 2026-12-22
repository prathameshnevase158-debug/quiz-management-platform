import express from "express";

import {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
} from "../controllers/questionController.js";

import {
  createQuestionValidation,
  updateQuestionValidation,
} from "../validations/questionValidation.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

//////////////////////////////////////////////////////
// Public / Protected Routes
//////////////////////////////////////////////////////

router.get("/", protect, authorize("ADMIN"), getQuestions);

router.get("/:id", protect, authorize("ADMIN"), getQuestionById);

//////////////////////////////////////////////////////
// Admin Routes
//////////////////////////////////////////////////////

router.post(
  "/",
  protect,
  authorize("ADMIN"),
  createQuestionValidation,
  createQuestion
);

router.put(
  "/:id",
  protect,
  authorize("ADMIN"),
  updateQuestionValidation,
  updateQuestion
);

router.delete(
  "/:id",
  protect,
  authorize("ADMIN"),
  deleteQuestion
);

export default router;