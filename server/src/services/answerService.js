import prisma from "../config/prisma.js";

export const saveAnswerService = async ({ attemptId, questionId, optionId, optionIds, textAnswer, userId }) => {
  const attempt = await prisma.quizAttempt.findUnique({ where: { id: Number(attemptId) }, include: { quiz: true } });
  if (!attempt) throw new Error("Quiz attempt not found");
  if (attempt.userId !== Number(userId)) throw new Error("You cannot answer another student's attempt");
  if (attempt.isSubmitted) throw new Error("Quiz attempt already submitted");
  if (Date.now() > attempt.startedAt.getTime() + (attempt.durationMinutes || attempt.quiz.duration) * 60000) throw new Error("Quiz time has expired");
  const mapping = await prisma.quizQuestion.findUnique({
    where: { quizId_questionId: { quizId: attempt.quizId, questionId: Number(questionId) } },
    include: { question: { include: { options: true } } }
  });
  if (!mapping) throw new Error("Question does not belong to this quiz");
  const type = mapping.question.questionType;
  if ((type === "MULTIPLE_CHOICE" && Array.isArray(optionIds) && optionIds.length === 0) ||
      (["FILL_BLANK","CODE_BASED","MATCHING"].includes(type) && !String(textAnswer || "").trim())) {
    await prisma.answer.deleteMany({ where: { attemptId: attempt.id, questionId: Number(questionId) } });
    return { cleared: true };
  }
  let selectedIds = [];
  if (["SINGLE_CHOICE","TRUE_FALSE","IMAGE_BASED"].includes(type)) {
    if (!optionId) throw new Error("Select an answer option");
    const option = await prisma.option.findFirst({ where: { id: Number(optionId), questionId: Number(questionId) } });
    if (!option) throw new Error("Selected option does not belong to this question");
    selectedIds = [option.id];
  } else if (type === "MULTIPLE_CHOICE") {
    selectedIds = [...new Set((optionIds || (optionId ? [optionId] : [])).map(Number))];
    if (!selectedIds.length) throw new Error("Select at least one answer");
    const count = await prisma.option.count({ where: { id: { in: selectedIds }, questionId: Number(questionId) } });
    if (count !== selectedIds.length) throw new Error("One or more selected options are invalid");
  } else if (["FILL_BLANK","CODE_BASED"].includes(type) || type === "MATCHING") {
    if (!String(textAnswer || "").trim()) throw new Error("Your answer is required");
    if (type === "MATCHING") {
      try { JSON.parse(textAnswer); } catch { throw new Error("Matching answer must be valid JSON"); }
    }
  }
  const data = {
    optionId: selectedIds.length === 1 ? selectedIds[0] : null,
    selectedOptionIds: selectedIds.length ? selectedIds : undefined,
    textAnswer: textAnswer === undefined ? null : String(textAnswer),
    isCorrect: false, marksObtained: 0, answeredAt: new Date()
  };
  return prisma.answer.upsert({
    where: { attemptId_questionId: { attemptId: attempt.id, questionId: Number(questionId) } },
    update: data,
    create: { attemptId: attempt.id, questionId: Number(questionId), ...data }
  });
};
