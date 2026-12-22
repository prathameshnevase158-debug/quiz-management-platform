import api from "./api";

//////////////////////////////////////////////////////
// Get Leaderboard By Quiz
//////////////////////////////////////////////////////

export const getLeaderboardByQuiz = async (quizId) => {
  const response = await api.get(
    `/leaderboards/quiz/${quizId}`
  );

  return response.data;
};

//////////////////////////////////////////////////////
// Generate Leaderboard
//////////////////////////////////////////////////////

export const generateLeaderboard = async (quizId) => {
  const response = await api.post(
    `/leaderboards/quiz/${quizId}/generate`
  );

  return response.data;
};