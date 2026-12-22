import express from "express";
import { saveAnswer } from "../controllers/answerController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
const router = express.Router();
router.post("/", protect, authorize("STUDENT"), saveAnswer);
export default router;
