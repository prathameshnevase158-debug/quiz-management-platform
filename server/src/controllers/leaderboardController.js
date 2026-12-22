import { getLeaderboardByQuizService, generateLeaderboardService } from "../services/leaderboardService.js";
import prisma from "../config/prisma.js";

export const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await getLeaderboardByQuizService(req.params.quizId);
    res.json({ success: true, leaderboard });
  } catch (error) { res.status(500).json({ success: false, message: "Failed to fetch leaderboard" }); }
};

export const getGlobalLeaderboard = async (req, res) => {
  try {
    const period = ["all","week","month"].includes(req.query.period) ? req.query.period : "all";
    const since = period === "week" ? new Date(Date.now()-7*86400000) : period === "month" ? new Date(Date.now()-30*86400000) : null;
    const filters = {};
    if (since) filters.createdAt = { gte: since };
    if (req.query.categoryId) {
      const categoryId = Number(req.query.categoryId);
      if (!Number.isInteger(categoryId) || categoryId < 1) return res.status(400).json({ success: false, message: "Invalid categoryId" });
      filters.quiz = { categoryId };
    }
    const results = await prisma.result.findMany({
      where: filters,
      include: { user: { select: { id: true, name: true } } }
    });
    const byUser = new Map();
    for (const r of results) {
      const current = byUser.get(r.userId) || { user: r.user, total: 0, count: 0, passed: 0, highest: 0, quizIds: new Set() };
      current.total += r.percentage; current.count += 1; current.passed += r.isPassed ? 1 : 0; current.highest = Math.max(current.highest, r.percentage); current.quizIds.add(r.quizId);
      byUser.set(r.userId, current);
    }
    const sort = ["average","highest","completed"].includes(req.query.sort) ? req.query.sort : "average";
    const sorters = {
      highest: (a,b) => b.highestScore-a.highestScore || b.averageScore-a.averageScore,
      completed: (a,b) => b.quizzesCompleted-a.quizzesCompleted || b.averageScore-a.averageScore,
      average: (a,b) => b.averageScore-a.averageScore || b.quizzesCompleted-a.quizzesCompleted
    };
    const leaderboard = [...byUser.values()].map(v => ({ user: v.user, averageScore: Number((v.total/v.count).toFixed(2)), quizzesCompleted: v.quizIds.size, attempts: v.count, passed: v.passed, highestScore: v.highest }))
      .sort(sorters[sort] || sorters.average)
      .map((v,i) => ({ rank: i+1, ...v }));
    res.json({ success: true, leaderboard });
  } catch (error) { res.status(500).json({ success: false, message: "Failed to fetch leaderboard" }); }
};

export const generateLeaderboard = async (req, res) => {
  try {
    const leaderboard = await generateLeaderboardService(req.params.quizId);
    res.json({ success: true, message: "Leaderboard generated successfully", leaderboard });
  } catch (error) { res.status(500).json({ success: false, message: "Failed to generate leaderboard" }); }
};
