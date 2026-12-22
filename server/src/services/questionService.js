import prisma from "../config/prisma.js";

const includeQuestion = {
  category: true,
  creator: { select: { id: true, name: true, email: true } },
  options: true
};

export const createQuestionService = async data => {
  return prisma.$transaction(async tx => {
    const question = await tx.question.create({
      data: {
        questionText: data.questionText, questionType: data.questionType,
        difficulty: data.difficulty, marks: Number(data.marks),
        explanation: data.explanation,
        correctAnswer: data.correctAnswer || null,
        imageUrl: data.imageUrl || null,
        matchPairs: data.matchPairs || null,
        matchItems: data.matchItems || null,
        category: { connect: { id: Number(data.categoryId) } },
        creator: { connect: { id: Number(data.createdBy) } },
        options: { create: (data.options || []).map(o => ({ optionText: o.optionText, isCorrect: Boolean(o.isCorrect), imageUrl: o.imageUrl || null, matchKey: o.matchKey || null })) }
      },
      include: includeQuestion
    });
    if (data.quizId) {
      const quizId = Number(data.quizId);
      const count = await tx.quizQuestion.count({ where: { quizId } });
      await tx.quizQuestion.create({ data: { quizId, questionId: question.id, orderNo: count + 1 } });
    }
    return question;
  });
};

export const getQuestionsService = async () => prisma.question.findMany({
  include: includeQuestion, orderBy: { createdAt: "desc" }
});
export const getQuestionByIdService = async id => prisma.question.findUnique({
  where: { id: Number(id) }, include: includeQuestion
});
export const deleteQuestionService = async id => {
  const attemptCount = await prisma.quizAttempt.count({
    where: { quiz: { quizQuestions: { some: { questionId: Number(id) } } } }
  });
  if (attemptCount) throw new Error("This question is linked to a quiz attempt and cannot be deleted; preserve result history.");
  return prisma.question.delete({ where: { id: Number(id) } });
};

export const updateQuestionService = async (id, data) => prisma.$transaction(async tx => {
  const attemptCount = await tx.quizAttempt.count({
    where: { quiz: { quizQuestions: { some: { questionId: Number(id) } } } }
  });
  if (attemptCount) throw new Error("This question has been used in quiz attempts and cannot be edited. Create a new question to preserve result history.");
  await tx.option.deleteMany({ where: { questionId: Number(id) } });
  const question = await tx.question.update({
    where: { id: Number(id) },
    data: {
      questionText: data.questionText, questionType: data.questionType,
      difficulty: data.difficulty, marks: Number(data.marks),
      explanation: data.explanation,
      correctAnswer: data.correctAnswer || null,
      imageUrl: data.imageUrl || null,
      matchPairs: data.matchPairs || null,
      matchItems: data.matchItems || null,
      category: { connect: { id: Number(data.categoryId) } },
      options: { create: (data.options || []).map(o => ({ optionText: o.optionText, isCorrect: Boolean(o.isCorrect), imageUrl: o.imageUrl || null, matchKey: o.matchKey || null })) }
    },
    include: { ...includeQuestion, creator: true }
  });
  if (data.quizId) {
    const quizId = Number(data.quizId);
    const exists = await tx.quizQuestion.findUnique({ where: { quizId_questionId: { quizId, questionId: Number(id) } } });
    if (!exists) {
      const count = await tx.quizQuestion.count({ where: { quizId } });
      await tx.quizQuestion.create({ data: { quizId, questionId: Number(id), orderNo: count + 1 } });
    }
  }
  return question;
});
