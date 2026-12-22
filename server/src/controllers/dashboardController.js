import prisma from "../config/prisma.js";
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers, totalStudents, totalAdmins, totalCategories, totalQuizzes,
      totalQuestions, totalAttempts, publishedQuizzes, draftQuizzes, unpublishedQuizzes,
      recentUsers, recentQuizzes, recentAttempts, aggregate, passedAttempts, failedAttempts
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.category.count(),
      prisma.quiz.count(),
      prisma.question.count(),
      prisma.quizAttempt.count(),
      prisma.quiz.count({ where: { status: "PUBLISHED" } }),
      prisma.quiz.count({ where: { status: "DRAFT" } }),
      prisma.quiz.count({ where: { status: "UNPUBLISHED" } }),
      prisma.user.findMany({ where: { role: "STUDENT" }, take: 5, orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, role: true, createdAt: true } }),
      prisma.quiz.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { category: true, creator: { select: { id: true, name: true } } } }),
      prisma.quizAttempt.findMany({ where: { isSubmitted: true }, take: 5, orderBy: { submittedAt: "desc" }, include: { user: { select: { id: true, name: true } }, quiz: { select: { id: true, title: true } }, result: true } }),
      prisma.result.aggregate({ _avg: { percentage: true } }),
      prisma.result.count({ where: { isPassed: true } }),
      prisma.result.count({ where: { isPassed: false } })
    ]);
    return res.json({
      success: true,
      statistics: {
        totalUsers, totalStudents, totalAdmins, totalCategories, totalQuizzes,
        totalQuestions, totalAttempts, publishedQuizzes, draftQuizzes, unpublishedQuizzes,
        averageScore: Number(aggregate._avg.percentage || 0),
        passedAttempts, failedAttempts
      },
      recentUsers, recentQuizzes, recentAttempts
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);
    return res.status(500).json({ success: false, message: "Unable to load dashboard statistics" });
  }
};
