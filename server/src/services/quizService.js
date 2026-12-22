import prisma from "../config/prisma.js";

export const getAllQuizzesService = async (role = "STUDENT") => {
  const now = new Date();
  return prisma.quiz.findMany({
    where: role === "ADMIN" ? {} : {
      status: "PUBLISHED",
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }
      ]
    },
    include: { category: true, creator: { select: { id: true, name: true } }, _count: { select: { attempts: true, quizQuestions: true } } },
    orderBy: { createdAt: "desc" }
  });
};

export const getQuizByIdService = async (id, role = "STUDENT", userId = null) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: Number(id) },
    include: {
      category: true,
      creator: { select: { id: true, name: true } },
      quizQuestions: {
        orderBy: { orderNo: "asc" },
        include: { question: { include: { options: true, category: true } } }
      }
    }
  });
  const now = new Date();
  if (!quiz) return null;
  let hasActiveAttempt = false;
  if (role !== "ADMIN") {
    hasActiveAttempt = Boolean(await prisma.quizAttempt.findFirst({
      where: { quizId: Number(id), userId: Number(userId), isSubmitted: false },
      select: { id: true }
    }));
  }
  if (role !== "ADMIN" && !hasActiveAttempt && (quiz.status !== "PUBLISHED" ||
    (quiz.startsAt && quiz.startsAt > now) || (quiz.endsAt && quiz.endsAt < now))) return null;
  const quizQuestions = quiz.quizQuestions.map((item, index) => ({
    ...item, displayNumber: index + 1,
    ...(role === "ADMIN" ? {} : {
      question: {
        ...item.question,
        correctAnswer: undefined,
        matchPairs: undefined,
        matchItems: item.question.matchItems,
        options: item.question.options.map(({ id, optionText, imageUrl, matchKey }) => ({ id, optionText, imageUrl, matchKey }))
      }
    })
  }));
  return { ...quiz, quizQuestions };
};

export const createQuizService = async data => prisma.quiz.create({
  data: {
    title: data.title, description: data.description, instructions: data.instructions,
    thumbnailUrl: data.thumbnailUrl || null,
    startsAt: data.startsAt ? new Date(data.startsAt) : null,
    endsAt: data.endsAt ? new Date(data.endsAt) : null,
    randomizeQuestions: Boolean(data.randomizeQuestions),
    randomizeOptions: Boolean(data.randomizeOptions),
    negativeMarking: Boolean(data.negativeMarking),
    negativeMarks: Number(data.negativeMarks || 0),
    difficulty: data.difficulty, duration: Number(data.duration),
    totalMarks: Number(data.totalMarks), passingMarks: Number(data.passingMarks || 0),
    passingPercentage: Number(data.passingPercentage ?? 60),
    maxAttempts: Number(data.maxAttempts || 0), status: "DRAFT",
    category: { connect: { id: Number(data.categoryId) } },
    creator: { connect: { id: Number(data.createdBy) } }
  },
  include: { category: true, creator: { select: { id: true, name: true } } }
});

export const updateQuizService = async (id, data) => {
  const startsAt = data.startsAt !== undefined ? (data.startsAt ? new Date(data.startsAt) : null) : undefined;
  const endsAt = data.endsAt !== undefined ? (data.endsAt ? new Date(data.endsAt) : null) : undefined;
  if (startsAt && endsAt && startsAt >= endsAt) throw new Error("Quiz end date must be after start date");
  return prisma.quiz.update({
    where: { id: Number(id) },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.instructions !== undefined && { instructions: data.instructions }),
      ...(data.thumbnailUrl !== undefined && { thumbnailUrl: data.thumbnailUrl || null }),
      ...(startsAt !== undefined && { startsAt }),
      ...(endsAt !== undefined && { endsAt }),
      ...(data.difficulty !== undefined && { difficulty: data.difficulty }),
      ...(data.duration !== undefined && { duration: Number(data.duration) }),
      ...(data.totalMarks !== undefined && { totalMarks: Number(data.totalMarks) }),
      ...(data.passingMarks !== undefined && { passingMarks: Number(data.passingMarks) }),
      ...(data.passingPercentage !== undefined && { passingPercentage: Number(data.passingPercentage) }),
      ...(data.maxAttempts !== undefined && { maxAttempts: Number(data.maxAttempts) }),
      ...(data.randomizeQuestions !== undefined && { randomizeQuestions: Boolean(data.randomizeQuestions) }),
      ...(data.randomizeOptions !== undefined && { randomizeOptions: Boolean(data.randomizeOptions) }),
      ...(data.negativeMarking !== undefined && { negativeMarking: Boolean(data.negativeMarking) }),
      ...(data.negativeMarks !== undefined && { negativeMarks: Number(data.negativeMarks) }),
      ...(data.categoryId !== undefined && { category: { connect: { id: Number(data.categoryId) } } })
    },
    include: { category: true, creator: { select: { id: true, name: true } } }
  });
};

export const publishQuizService = async id => {
  const quiz = await prisma.quiz.findUnique({ where: { id: Number(id) }, include: { quizQuestions: true } });
  if (!quiz) throw new Error("Quiz not found");
  if (!quiz.quizQuestions.length) throw new Error("Add at least one question before publishing");
  if (quiz.startsAt && quiz.endsAt && quiz.startsAt >= quiz.endsAt) throw new Error("Quiz end date must be after start date");
  return prisma.quiz.update({ where: { id: Number(id) }, data: { status: "PUBLISHED" }, include: { category: true } });
};
export const unpublishQuizService = async id => {
  const quiz = await prisma.quiz.findUnique({ where: { id: Number(id) } });
  if (!quiz) throw new Error("Quiz not found");
  return prisma.quiz.update({ where: { id: Number(id) }, data: { status: "UNPUBLISHED" }, include: { category: true } });
};
export const deleteQuizService = async id => {
  const quizId = Number(id);
  const attemptCount = await prisma.quizAttempt.count({ where: { quizId } });
  if (attemptCount) throw new Error("This quiz has attempts and cannot be deleted; unpublish it to preserve result history.");
  return prisma.quiz.delete({ where: { id: quizId } });
};
