import prisma from "../config/prisma.js";

export const getLeaderboardByQuizService = async quizId => {
  const results = await prisma.result.findMany({
    where: { quizId: Number(quizId) },
    include: { user: { select: { id: true, name: true } }, quiz: { select: { id: true, title: true } } },
    orderBy: [{ percentage: "desc" }, { obtainedMarks: "desc" }, { createdAt: "asc" }]
  });
  const bestByUser = new Map();
  for (const result of results) if (!bestByUser.has(result.userId)) bestByUser.set(result.userId, result);
  return [...bestByUser.values()].map((result,index) => ({
    id: result.id, rank: index + 1, user: result.user, quiz: result.quiz,
    score: result.obtainedMarks, percentage: result.percentage, isPassed: result.isPassed
  }));
};

export const generateLeaderboardService = async quizId => {
  const rankings = await getLeaderboardByQuizService(quizId);
  await prisma.$transaction(async tx => {
    await tx.leaderboard.deleteMany({ where: { quizId: Number(quizId) } });
    if (rankings.length) await tx.leaderboard.createMany({
      data: rankings.map(row => ({
        quizId: Number(quizId), userId: row.user.id,
        score: Math.round(row.score), percentage: row.percentage, rank: row.rank
      })),
      skipDuplicates: true
    });
  });
  return rankings;
};
