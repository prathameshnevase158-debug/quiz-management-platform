import prisma from "../config/prisma.js";

const groupByDate = (items, dateKey) => {
  const grouped = new Map();
  for (const item of items) {
    const date = new Date(item[dateKey]).toISOString().slice(0, 10);
    grouped.set(date, (grouped.get(date) || 0) + 1);
  }
  return [...grouped.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-14).map(([date, count]) => ({ date, count }));
};

export const getAnalyticsService = async () => {
  const [users, quizzes, questions, attempts, results, categories] = await Promise.all([
    prisma.user.findMany({ where: { role: "STUDENT" }, select: { createdAt: true } }),
    prisma.quiz.findMany({ select: { id: true, title: true, categoryId: true, category: { select: { name: true } }, _count: { select: { attempts: true } } } }),
    prisma.question.count(),
    prisma.quizAttempt.findMany({ select: { createdAt: true, isSubmitted: true } }),
    prisma.result.findMany({ select: { percentage: true, isPassed: true, quizId: true, userId: true, createdAt: true, quiz: { select: { title: true, category: { select: { name: true } } } } } }),
    prisma.category.findMany({ select: { id: true, name: true, _count: { select: { quizzes: true } } } })
  ]);
  const avg = results.length ? results.reduce((s, r) => s + r.percentage, 0) / results.length : 0;
  const quizCounts = quizzes.map(q => ({ title: q.title, attempts: q._count.attempts })).sort((a,b) => b.attempts-a.attempts).slice(0,8);
  const categoryCounts = new Map();
  for (const q of quizzes) categoryCounts.set(q.category.name, (categoryCounts.get(q.category.name) || 0) + q._count.attempts);
  const scoreGroups = new Map();
  for (const r of results) {
    const current = scoreGroups.get(r.quiz.title) || { quiz: r.quiz.title, total: 0, count: 0 };
    current.total += r.percentage; current.count += 1; scoreGroups.set(r.quiz.title, current);
  }
  const averageScores = [...scoreGroups.values()].map(v => ({ quiz: v.quiz, score: Number((v.total / v.count).toFixed(1)) }));
  return {
    totalUsers: users.length, totalQuizzes: quizzes.length, totalQuestions: questions,
    totalAttempts: attempts.length, completedAttempts: attempts.filter(a => a.isSubmitted).length,
    averagePercentage: Number(avg.toFixed(2)),
    passedResults: results.filter(r => r.isPassed).length,
    failedResults: results.filter(r => !r.isPassed).length,
    passFailRatio: [
      { status: "Passed", count: results.filter(r => r.isPassed).length },
      { status: "Failed", count: results.filter(r => !r.isPassed).length }
    ],
    attemptsOverTime: groupByDate(attempts, "createdAt"),
    registrationsOverTime: groupByDate(users, "createdAt"),
    averageScores: averageScores.slice(0,10),
    popularQuizzes: quizCounts,
    popularCategories: [...categoryCounts.entries()].map(([category, attempts]) => ({ category, attempts })).sort((a,b)=>b.attempts-a.attempts).slice(0,8)
  };
};
