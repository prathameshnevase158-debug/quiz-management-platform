import prisma from "../config/prisma.js";
import { validationResult } from "express-validator";

import {
  createQuestionService,
  getQuestionsService,
  getQuestionByIdService,
  updateQuestionService,
  deleteQuestionService,
} from "../services/questionService.js";

//////////////////////////////////////////////////////
// Create Question
//////////////////////////////////////////////////////

export const createQuestion = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const question = await createQuestionService({
      ...req.body,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Question Created Successfully",
      question,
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
// Get All Questions
//////////////////////////////////////////////////////

export const getQuestions = async (req, res) => {
  try {
    const questions = await getQuestionsService();

    res.status(200).json({
      success: true,
      count: questions.length,
      questions,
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
// Get Single Question
//////////////////////////////////////////////////////

export const getQuestionById = async (req, res) => {
  try {
    const question = await getQuestionByIdService(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    res.status(200).json({
      success: true,
      question,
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
// Update Question
//////////////////////////////////////////////////////

export const updateQuestion = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const question = await updateQuestionService(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Question Updated Successfully",
      question,
    });
  } catch (error) {
    console.log(error);
    const status = /used in quiz attempts|cannot be edited/i.test(error.message) ? 409 : 500;
    res.status(status).json({ success: false, message: error.message });
  }
};

//////////////////////////////////////////////////////
// Delete Question
//////////////////////////////////////////////////////

export const deleteQuestion = async (req, res) => {
  try {
    await deleteQuestionService(req.params.id);

    res.status(200).json({
      success: true,
      message: "Question Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    const status = /cannot be deleted|linked to a quiz attempt/i.test(error.message) ? 409 : 500;
    res.status(status).json({ success: false, message: error.message });
  }
};
export const getQuizQuestions = async (req, res) => {
  try {
    const questions = await prisma.question.findMany({
      where: { quizQuestions: { some: { quizId: Number(req.params.quizId) } } },
      include: { category: true, options: true },
      orderBy: { createdAt: "asc" }
    });
    res.json({ success: true, count: questions.length, questions });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to load quiz questions" });
  }
};

export const createQuestionForQuiz = async (req, res) => {
  req.body.quizId = Number(req.params.quizId);
  return createQuestion(req, res);
};
