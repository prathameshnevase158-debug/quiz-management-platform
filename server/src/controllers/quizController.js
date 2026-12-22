import { sendEmail } from "../utils/mailer.js";
import prisma from "../config/prisma.js";
  import { validationResult } from "express-validator";

  import {
    getAllQuizzesService,
    getQuizByIdService,
    createQuizService,
    updateQuizService,
    publishQuizService,
    unpublishQuizService,
    deleteQuizService,
  } from "../services/quizService.js";

  //////////////////////////////////////////////////////
  // Get All Quizzes
  //////////////////////////////////////////////////////

  export const getAllQuizzes = async (req, res) => {
    try {
      const quizzes = await getAllQuizzesService(req.user.role);

      res.status(200).json({
        success: true,
        count: quizzes.length,
        quizzes,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  };

  //////////////////////////////////////////////////////
  // Get Quiz By Id
  //////////////////////////////////////////////////////

  export const getQuizById = async (req, res) => {
    try {
      const id = Number(req.params.id);

      const quiz = await getQuizByIdService(id, req.user.role, req.user.id);

      if (!quiz) {
        return res.status(404).json({
          success: false,
          message: "Quiz not found",
        });
      }

      res.status(200).json({
        success: true,
        quiz,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  };

  //////////////////////////////////////////////////////
  // Create Quiz
  //////////////////////////////////////////////////////

  export const createQuiz = async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const {
        title,
        description,
        instructions,
        categoryId,
        difficulty,
        duration,
        totalMarks,
        passingMarks,
        passingPercentage = 60,
        maxAttempts = 0, startsAt, endsAt, thumbnailUrl,
        randomizeQuestions = false, randomizeOptions = false,
        negativeMarking = false, negativeMarks = 0,
      } = req.body;

      if (startsAt && endsAt && new Date(startsAt) >= new Date(endsAt)) {
        return res.status(400).json({ success: false, message: "Quiz end date must be after start date" });
      }
      if (negativeMarking && Number(negativeMarks) <= 0) {
        return res.status(400).json({ success: false, message: "Negative marks must be greater than zero when negative marking is enabled" });
      }
      const quiz = await createQuizService({
        title,
        description,
        instructions,
        categoryId: Number(categoryId),
        difficulty,
        duration: Number(duration),
        totalMarks: Number(totalMarks),
        passingMarks: Number(passingMarks ?? Math.ceil(Number(totalMarks) * Number(passingPercentage) / 100)),
        passingPercentage: Number(passingPercentage),
        maxAttempts: Number(maxAttempts || 0),
        startsAt, endsAt, thumbnailUrl,
        randomizeQuestions, randomizeOptions,
        negativeMarking, negativeMarks,
        createdBy: req.user.id,
      });

      res.status(201).json({
        success: true,
        message: "Quiz Created Successfully",
        quiz,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  //////////////////////////////////////////////////////
  // Update Quiz
  //////////////////////////////////////////////////////

  export const updateQuiz = async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
      const id = Number(req.params.id);
      if (req.body.startsAt && req.body.endsAt && new Date(req.body.startsAt) >= new Date(req.body.endsAt)) {
        return res.status(400).json({ success: false, message: "Quiz end date must be after start date" });
      }
      if (req.body.negativeMarking && Number(req.body.negativeMarks) <= 0) {
        return res.status(400).json({ success: false, message: "Negative marks must be greater than zero when negative marking is enabled" });
      }
      const quiz = await updateQuizService(id, req.body);

      res.status(200).json({
        success: true,
        message: "Quiz Updated Successfully",
        quiz,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: error.message || "Server Error",
      });
    }
  };

  //////////////////////////////////////////////////////
  // Publish Quiz
  //////////////////////////////////////////////////////

  export const publishQuiz = async (req, res) => {
    try {
      const id = Number(req.params.id);

      const quiz = await publishQuizService(id);
      const recipients = await prisma.user.findMany({ where: { role: "STUDENT", isActive: true, quizNotifications: true }, select: { email: true, name: true } });
      const baseUrl = process.env.CLIENT_URL || "http://localhost:5173";
      await Promise.allSettled(recipients.map(user => sendEmail({
        to: user.email,
        subject: `New quiz available: ${quiz.title}`,
        text: `Hello ${user.name}, a new quiz "${quiz.title}" is now available. Open ${baseUrl}/student to view it.`
      })));

      res.status(200).json({
        success: true,
        message: "Quiz Published Successfully",
        quiz,
      });
    } catch (error) {
      console.log("PUBLISH QUIZ ERROR:", error);

      if (error.message === "Quiz not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      res.status(500).json({
        success: false,
        message: error.message || "Server Error",
      });
    }
  };

  //////////////////////////////////////////////////////
  // Unpublish Quiz
  //////////////////////////////////////////////////////

  export const unpublishQuiz = async (req, res) => {
    try {
      const id = Number(req.params.id);

      const quiz = await unpublishQuizService(id);

      res.status(200).json({
        success: true,
        message: "Quiz moved to Draft Successfully",
        quiz,
      });
    } catch (error) {
      console.log("UNPUBLISH QUIZ ERROR:", error);

      if (error.message === "Quiz not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      res.status(500).json({
        success: false,
        message: error.message || "Server Error",
      });
    }
  };

  //////////////////////////////////////////////////////
  // Delete Quiz
  //////////////////////////////////////////////////////

  export const deleteQuiz = async (req, res) => {
    try {
      const id = Number(req.params.id);

      await deleteQuizService(id);

      res.status(200).json({
        success: true,
        message: "Quiz Deleted Successfully",
      });
    } catch (error) {
      console.log(error);
      const status = /not found/i.test(error.message) ? 404 : /cannot be deleted/i.test(error.message) ? 409 : 500;
      res.status(status).json({ success: false, message: error.message || "Server Error" });
    }
  };