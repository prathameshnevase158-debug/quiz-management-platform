import { createAttemptService, submitAttemptService } from "../services/attemptService.js";
import prisma from "../config/prisma.js";

export const createAttempt = async (req, res) => {
  try {
    const quizId = req.body?.quizId || req.params.quizId;
    if (!quizId) return res.status(400).json({ success: false, message: "Quiz ID is required" });
    const attempt = await createAttemptService(req.user.id, quizId);
    if (attempt.expired) return res.status(200).json({ success: true, expired: true, attempt: attempt.attempt, message: "The previous attempt timed out and was submitted." });
    return res.status(201).json({ success: true, message: "Quiz attempt created successfully", attempt });
  } catch (error) {
    const clientError = /not found|not available|not currently available|Maximum|already submitted|not allowed|no questions/i.test(error.message);
    return res.status(clientError ? 400 : 500).json({ success: false, message: error.message });
  }
};

export const submitAttempt = async (req, res) => {
  try {
    const { attemptId } = req.body || {};
    if (!attemptId) return res.status(400).json({ success: false, message: "Attempt ID is required" });
    if (req.params.quizId) {
      const requestedAttempt = await prisma.quizAttempt.findUnique({ where: { id: Number(attemptId) }, select: { quizId: true } });
      if (!requestedAttempt || requestedAttempt.quizId !== Number(req.params.quizId)) return res.status(400).json({ success: false, message: "Attempt does not belong to this quiz" });
    }
    const result = await submitAttemptService(attemptId, req.user.id);
    return res.status(200).json({ success: true, message: "Quiz submitted successfully", result });
  } catch (error) {
    const clientError = /not found|not available|Maximum|already submitted|not allowed/i.test(error.message);
    return res.status(clientError ? 400 : 500).json({ success: false, message: error.message });
  }
};

export const getMyAttempts = async (req, res) => {
  try {
    const attempts = await prisma.quizAttempt.findMany({
      where: { userId: req.user.id, isSubmitted: true },
      include: { quiz: { select: { id: true, title: true, duration: true } }, result: true },
      orderBy: { submittedAt: "desc" }
    });
    res.json({ success: true, attempts });
  } catch (error) { res.status(500).json({ success: false, message: "Unable to load attempt history" }); }
};

export const getAttemptById = async (req, res) => {
  try {
    const attempt = await prisma.quizAttempt.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        quiz: { include: { quizQuestions: { orderBy: { orderNo: "asc" }, include: { question: { include: { options: true } } } } } },
        result: true,
        certificate: true,
        user: { select: { id: true, name: true, email: true } },
        answers: { include: { option: true, question: { include: { options: true } } } }
      }
    });
    if (!attempt) return res.status(404).json({ success: false, message: "Attempt not found" });
    if (req.user.role !== "ADMIN" && attempt.userId !== req.user.id) return res.status(403).json({ success: false, message: "Access denied" });
    if (!attempt.isSubmitted && req.user.role !== "ADMIN") return res.status(403).json({ success: false, message: "Result is available after submission" });
    const answerByQuestion = new Map(attempt.answers.map(a => [a.questionId, a]));
    const questionsById = new Map(attempt.quiz.quizQuestions.map(item => [item.questionId, item]));
    const snapshotIds = Array.isArray(attempt.questionOrder) ? attempt.questionOrder.map(Number) : [];
    const questionItems = snapshotIds.length
      ? snapshotIds.map(questionId => questionsById.get(questionId)).filter(Boolean)
      : attempt.quiz.quizQuestions;
    const answers = questionItems.map(({ question }) => {
      const a = answerByQuestion.get(question.id);
      const selectedIds = Array.isArray(a?.selectedOptionIds) ? a.selectedOptionIds.map(Number) : a?.optionId ? [a.optionId] : [];
      return {
        questionId: question.id, question: question.questionText, questionType: question.questionType,
        selectedOption: a?.option?.optionText || null,
        selectedOptions: question.options.filter(o => selectedIds.includes(o.id)).map(o => o.optionText),
        answerText: a?.textAnswer || null,
        correctOptions: question.options.filter(o => o.isCorrect).map(o => o.optionText),
        correctAnswer: question.questionType === "MATCHING" ? JSON.stringify(question.matchPairs || {}) : (question.correctAnswer || null),
        isCorrect: Boolean(a?.isCorrect),
        explanation: question.explanation, marks: question.marks, marksObtained: a?.marksObtained ?? 0,
        imageUrl: question.imageUrl
      };
    });
    const correctAnswers = answers.filter(answer => answer.isCorrect).length;
    const answeredCount = answers.filter(answer => Boolean(
      answer.selectedOptions?.length || answer.selectedOption || String(answer.answerText || "").trim()
    )).length;
    const incorrectAnswers = Math.max(0, answeredCount - correctAnswers);
    const unanswered = Math.max(0, answers.length - answeredCount);
    res.json({ success: true, attempt: { ...attempt, answers, correctAnswers, incorrectAnswers, unanswered } });
  } catch (error) { res.status(500).json({ success: false, message: "Unable to load attempt" }); }
};


export const getAttemptSummary = async (req, res) => {
  try {
    const [attempts, answerCount] = await Promise.all([
      prisma.quizAttempt.findMany({ where: { userId: req.user.id, isSubmitted: true }, include: { result: true } }),
      prisma.answer.count({ where: { attempt: { userId: req.user.id, isSubmitted: true } } })
    ]);
    const scores = attempts.map(a => Number(a.percentage || 0));
    res.json({
      success: true,
      summary: {
        totalAttempted: attempts.length,
        passed: attempts.filter(a => a.result?.isPassed).length,
        failed: attempts.filter(a => a.result && !a.result.isPassed).length,
        averageScore: scores.length ? scores.reduce((a,b) => a+b,0)/scores.length : 0,
        highestScore: scores.length ? Math.max(...scores) : 0,
        totalQuestionsAnswered: answerCount
      }
    });
  } catch (error) { res.status(500).json({ success: false, message: "Unable to load student statistics" }); }
};


export const getAllAdminAttempts = async (req, res) => {
  try {
    const attempts = await prisma.quizAttempt.findMany({
      where: { isSubmitted: true },
      include: {
        user: { select: { id: true, name: true, email: true } },
        quiz: { select: { id: true, title: true } },
        result: true
      },
      orderBy: { submittedAt: "desc" }
    });
    res.json({ success: true, attempts });
  } catch (error) { res.status(500).json({ success: false, message: "Unable to load platform attempts" }); }
};
