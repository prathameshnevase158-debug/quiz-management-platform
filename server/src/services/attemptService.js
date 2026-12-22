import crypto from "crypto";
import prisma from "../config/prisma.js";
import { sendQuizResultEmail } from "../utils/mailer.js";
import { calculateAttemptScore } from "../utils/scoring.js";

const shuffle = values => {
  const array = [...values];
  for (let i = array.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};
export const createAttemptService = async (userId, quizId) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: Number(quizId) },
    include: { quizQuestions: { orderBy: { orderNo: "asc" }, include: { question: { include: { options: true } } } } }
  });
  const now = new Date();
  if (!quiz) throw new Error("Quiz not found");
  const active = await prisma.quizAttempt.findFirst({
    where: { userId: Number(userId), quizId: Number(quizId), isSubmitted: false }
  });
  if (active) {
    if (now > new Date(active.startedAt.getTime() + (active.durationMinutes || quiz.duration) * 60000)) {
      const timedOut = await submitAttemptService(active.id, userId);
      return { expired: true, attempt: timedOut.attempt };
    }
    return prisma.quizAttempt.findUnique({ where: { id: active.id }, include: { answers: true } });
  }
  if (quiz.status !== "PUBLISHED" || (quiz.startsAt && quiz.startsAt > now) || (quiz.endsAt && quiz.endsAt < now)) {
    throw new Error("Quiz is not currently available");
  }
  if (!quiz.quizQuestions.length) throw new Error("This quiz has no questions yet");
  const priorCount = await prisma.quizAttempt.count({ where: { userId: Number(userId), quizId: Number(quizId) } });
  if (quiz.maxAttempts > 0 && priorCount >= quiz.maxAttempts) throw new Error("Maximum attempts reached");
  const questionIds = quiz.quizQuestions.map(item => item.questionId);
  const questionOrder = quiz.randomizeQuestions ? shuffle(questionIds) : questionIds;
  const optionOrder = {};
  for (const item of quiz.quizQuestions) {
    const ids = item.question.options.map(option => option.id);
    optionOrder[String(item.questionId)] = quiz.randomizeOptions ? shuffle(ids) : ids;
  }
  const total = quiz.quizQuestions.reduce((sum, item) => sum + Number(item.question.marks || 0), 0);
  return prisma.quizAttempt.create({
    data: {
      userId: Number(userId), quizId: Number(quizId),
      totalMarks: total || quiz.totalMarks,
      questionOrder, optionOrder,
      durationMinutes: quiz.duration,
      negativeMarking: quiz.negativeMarking,
      negativeMarks: quiz.negativeMarks,
      passingPercentage: quiz.passingPercentage
    },
    include: { answers: true }
  });
};

export const submitAttemptService = async (attemptId, userId) => {
  const attempt = await prisma.quizAttempt.findUnique({
    where: { id: Number(attemptId) },
    include: {
      quiz: true,
      user: true,
      answers: { include: { option: true, question: { include: { options: true } } } }
    }
  });
  if (!attempt) throw new Error("Quiz attempt not found");
  if (attempt.userId !== Number(userId)) throw new Error("You are not allowed to submit this attempt");
  if (attempt.isSubmitted) {
    const existingResult = await prisma.result.findUnique({ where: { attemptId: attempt.id } });
    return { attempt, result: existingResult };
  }
  const submittedAt = new Date();
  const expiresAt = new Date(attempt.startedAt.getTime() + (attempt.durationMinutes || attempt.quiz.duration) * 60000);
  const elapsed = Math.max(0, Math.floor((Math.min(submittedAt.getTime(), expiresAt.getTime()) - attempt.startedAt.getTime()) / 1000));
  const allQuestionRows = await prisma.quizQuestion.findMany({
    where: { quizId: attempt.quizId }, include: { question: { include: { options: true } } }
  });
  const snapshotIds = Array.isArray(attempt.questionOrder) ? attempt.questionOrder.map(Number) : [];
  const questionRows = snapshotIds.length
    ? allQuestionRows.filter(row => snapshotIds.includes(Number(row.questionId)))
    : allQuestionRows;
  const scored = calculateAttemptScore(
    questionRows.map(row => row.question),
    attempt.answers,
    { negativeMarking: attempt.negativeMarking, negativeMarks: attempt.negativeMarks }
  );
  await Promise.all(scored.updates.map(update => prisma.answer.update({
    where: { id: update.answerId },
    data: { isCorrect: update.isCorrect, marksObtained: update.marksObtained }
  })));
  const { score, correctAnswers, incorrectAnswers, unanswered } = scored;
  const totalMarks = Number(attempt.totalMarks || questionRows.reduce((sum,row)=>sum+row.question.marks,0));
  const percentage = totalMarks > 0 ? Math.max(0, score / totalMarks * 100) : 0;
  const isPassed = percentage >= Number(attempt.passingPercentage ?? attempt.quiz.passingPercentage ?? 60);
  const updated = await prisma.quizAttempt.update({
    where: { id: attempt.id },
    data: { score, percentage, timeTaken: elapsed, isSubmitted: true, submittedAt }
  });
  const result = await prisma.result.upsert({
    where: { attemptId: attempt.id },
    update: { obtainedMarks: score, totalMarks, percentage, correctAnswers, incorrectAnswers, unanswered, isPassed },
    create: {
      userId: attempt.userId, quizId: attempt.quizId, attemptId: attempt.id,
      totalMarks, obtainedMarks: score, percentage, correctAnswers, incorrectAnswers, unanswered, isPassed
    }
  });
  let certificate = null;
  if (isPassed) {
    certificate = await prisma.certificate.upsert({
      where: { attemptId: attempt.id },
      update: {},
      create: {
        certificateNo: `QZ-${new Date().getFullYear()}-${attempt.id}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
        attemptId: attempt.id, userId: attempt.userId, quizId: attempt.quizId
      }
    });
  }
  try {
    await sendQuizResultEmail({ user: attempt.user, quiz: attempt.quiz, result, certificate });
  } catch (error) {
    console.error("Quiz result email failed:", error.message);
  }
  return { attempt: updated, result: { ...result, timeTaken: elapsed }, certificate };
};
