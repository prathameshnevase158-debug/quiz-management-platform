import express from "express";
import multer from "multer";
import {
  getAllQuizzes, getQuizById, createQuiz, updateQuiz,
  publishQuiz, unpublishQuiz, deleteQuiz
} from "../controllers/quizController.js";
import { createQuizValidation, updateQuizValidation } from "../validations/quizValidation.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { createAttempt, submitAttempt } from "../controllers/attemptController.js";
import { getQuizQuestions, createQuestionForQuiz } from "../controllers/questionController.js";
import { createQuestionValidation } from "../validations/questionValidation.js";
import { importQuestions } from "../controllers/questionImportController.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    const allowed = /\.(csv|xlsx|xls)$/i.test(file.originalname);
    callback(allowed ? null : new Error("Only CSV, XLS and XLSX files are allowed"), allowed);
  }
});
router.post("/:quizId/start", protect, authorize("STUDENT"), createAttempt);
router.post("/:quizId/submit", protect, authorize("STUDENT"), submitAttempt);
router.get("/:quizId/questions", protect, authorize("ADMIN"), getQuizQuestions);
router.post("/:quizId/questions/import", protect, authorize("ADMIN"), upload.single("file"), importQuestions);
router.post("/:quizId/questions", protect, authorize("ADMIN"), createQuestionValidation, createQuestionForQuiz);
router.get("/", protect, getAllQuizzes);
router.get("/:id", protect, getQuizById);
router.post("/", protect, authorize("ADMIN"), createQuizValidation, createQuiz);
router.put("/:id", protect, authorize("ADMIN"), updateQuizValidation, updateQuiz);
router.patch("/:id/publish", protect, authorize("ADMIN"), publishQuiz);
router.patch("/:id/unpublish", protect, authorize("ADMIN"), unpublishQuiz);
router.delete("/:id", protect, authorize("ADMIN"), deleteQuiz);
export default router;
