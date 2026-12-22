import prisma from "../config/prisma.js";

export const createResultService = async attemptId => {
  const attempt = await prisma.quizAttempt.findUnique({ where: { id: Number(attemptId) }, include: { quiz: true, answers: true } });
  if (!attempt) throw new Error("Quiz attempt not found");
  if (!attempt.isSubmitted) throw new Error("Quiz attempt is not submitted");
  const correctAnswers = attempt.answers.filter(a => a.isCorrect).length;
  const incorrectAnswers = attempt.answers.filter(a => !a.isCorrect).length;
  const questionCount = await prisma.quizQuestion.count({ where: { quizId: attempt.quizId } });
  const unanswered = Math.max(0, questionCount - attempt.answers.length);
  const isPassed = Number(attempt.percentage) >= Number(attempt.passingPercentage ?? attempt.quiz.passingPercentage ?? 60);
  return prisma.result.upsert({
    where: { attemptId: attempt.id },
    update: { obtainedMarks: attempt.score, totalMarks: attempt.totalMarks, percentage: attempt.percentage, correctAnswers, incorrectAnswers, unanswered, isPassed },
    create: { userId: attempt.userId, quizId: attempt.quizId, attemptId: attempt.id, totalMarks: attempt.totalMarks, obtainedMarks: attempt.score, percentage: attempt.percentage, correctAnswers, incorrectAnswers, unanswered, isPassed }
  });
};
