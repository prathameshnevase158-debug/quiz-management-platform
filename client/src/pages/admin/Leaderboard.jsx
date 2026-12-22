import { useEffect, useState } from "react";
import {
  Trophy,
  Medal,
  RefreshCw,
  Loader2,
  User,
  Mail,
  BookOpen,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getLeaderboardByQuiz,
  generateLeaderboard,
} from "../../services/leaderboardService";

import { getQuizzes } from "../../services/quizService";

const Leaderboard = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState("");

  const [leaderboard, setLeaderboard] = useState([]);

  const [loadingQuizzes, setLoadingQuizzes] = useState(true);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [generating, setGenerating] = useState(false);

  //////////////////////////////////////////////////////
  // Load Quizzes
  //////////////////////////////////////////////////////

  const loadQuizzes = async () => {
    try {
      setLoadingQuizzes(true);

      const response = await getQuizzes();

      console.log("QUIZZES RESPONSE:", response);

      const quizList = Array.isArray(response?.quizzes)
        ? response.quizzes
        : [];

      setQuizzes(quizList);

      // Automatically select first quiz
      if (quizList.length > 0) {
        setSelectedQuizId(String(quizList[0].id));
      }
    } catch (error) {
      console.error("QUIZZES LOAD ERROR:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to load quizzes"
      );
    } finally {
      setLoadingQuizzes(false);
    }
  };

  //////////////////////////////////////////////////////
  // Load Leaderboard
  //////////////////////////////////////////////////////

  const loadLeaderboard = async (quizId) => {
    if (!quizId) {
      setLeaderboard([]);
      return;
    }

    try {
      setLoadingLeaderboard(true);

      const response =
        await getLeaderboardByQuiz(quizId);

      console.log(
        "LEADERBOARD RESPONSE:",
        response
      );

      setLeaderboard(
        Array.isArray(response?.leaderboard)
          ? response.leaderboard
          : []
      );
    } catch (error) {
      console.error(
        "LEADERBOARD LOAD ERROR:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to load leaderboard"
      );

      setLeaderboard([]);
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  //////////////////////////////////////////////////////
  // Initial Load
  //////////////////////////////////////////////////////

  useEffect(() => {
    loadQuizzes();
  }, []);

  //////////////////////////////////////////////////////
  // Load Leaderboard When Quiz Changes
  //////////////////////////////////////////////////////

  useEffect(() => {
    if (selectedQuizId) {
      loadLeaderboard(selectedQuizId);
    }
  }, [selectedQuizId]);

  //////////////////////////////////////////////////////
  // Generate Leaderboard
  //////////////////////////////////////////////////////

  const handleGenerateLeaderboard = async () => {
    if (!selectedQuizId) {
      toast.error("Please select a quiz");
      return;
    }

    try {
      setGenerating(true);

      const response =
        await generateLeaderboard(
          selectedQuizId
        );

      console.log(
        "GENERATED LEADERBOARD:",
        response
      );

      toast.success(
        response?.message ||
          "Leaderboard generated successfully"
      );

      await loadLeaderboard(selectedQuizId);
    } catch (error) {
      console.error(
        "GENERATE LEADERBOARD ERROR:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to generate leaderboard"
      );
    } finally {
      setGenerating(false);
    }
  };

  //////////////////////////////////////////////////////
  // Selected Quiz
  //////////////////////////////////////////////////////

  const selectedQuiz = quizzes.find(
    (quiz) =>
      String(quiz.id) === String(selectedQuizId)
  );

  //////////////////////////////////////////////////////
  // Loading Quizzes
  //////////////////////////////////////////////////////

  if (loadingQuizzes) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2
          size={40}
          className="animate-spin text-indigo-600"
        />
      </div>
    );
  }

  //////////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////////

  return (
    <div className="space-y-7">

      {/* Header */}

      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Leaderboard
        </h1>

        <p className="text-slate-500 mt-2">
          View and manage quiz rankings
        </p>
      </div>

      {/* Quiz Selection */}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">

          <div className="flex-1">

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Select Quiz
            </label>

            <div className="relative">

              <BookOpen
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={selectedQuizId}
                onChange={(e) =>
                  setSelectedQuizId(e.target.value)
                }
                className="w-full border border-slate-300 rounded-xl pl-11 pr-4 py-3.5 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 bg-white text-slate-700"
              >

                <option value="">
                  Select a quiz
                </option>

                {quizzes.map((quiz) => (
                  <option
                    key={quiz.id}
                    value={quiz.id}
                  >
                    {quiz.title}
                  </option>
                ))}

              </select>

            </div>

          </div>

          <button
            type="button"
            onClick={handleGenerateLeaderboard}
            disabled={
              !selectedQuizId ||
              generating ||
              loadingLeaderboard
            }
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold transition"
          >

            {generating ? (
              <>
                <Loader2
                  size={18}
                  className="animate-spin"
                />

                Generating...
              </>
            ) : (
              <>
                <RefreshCw size={18} />

                Generate Leaderboard
              </>
            )}

          </button>

        </div>

        {/* Selected Quiz Info */}

        {selectedQuiz && (
          <div className="mt-5 p-4 rounded-xl bg-indigo-50 border border-indigo-100">

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">

                <BookOpen
                  size={19}
                  className="text-indigo-600"
                />

              </div>

              <div>

                <p className="font-semibold text-slate-800">
                  {selectedQuiz.title}
                </p>

                <p className="text-sm text-slate-500">
                  {selectedQuiz.category?.name ||
                    "No Category"}{" "}
                  •{" "}
                  {selectedQuiz.difficulty ||
                    "N/A"}
                </p>

              </div>

            </div>

          </div>
        )}

      </div>

      {/* No Quizzes */}

      {quizzes.length === 0 ? (

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm py-20 text-center">

          <BookOpen
            size={50}
            className="mx-auto text-slate-300"
          />

          <h2 className="text-xl font-bold text-slate-800 mt-5">
            No Quizzes Available
          </h2>

          <p className="text-slate-500 mt-2">
            Create a quiz first to view its leaderboard.
          </p>

        </div>

      ) : (

        <>
          {/* Stats */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

              <p className="text-sm font-medium text-slate-500">
                Participants
              </p>

              <p className="text-3xl font-bold text-slate-800 mt-2">
                {leaderboard.length}
              </p>

            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

              <p className="text-sm font-medium text-slate-500">
                Top Score
              </p>

              <p className="text-3xl font-bold text-indigo-600 mt-2">
                {leaderboard.length > 0
                  ? leaderboard[0]?.score ?? 0
                  : 0}
              </p>

            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

              <p className="text-sm font-medium text-slate-500">
                Highest Percentage
              </p>

              <p className="text-3xl font-bold text-emerald-600 mt-2">
                {leaderboard.length > 0
                  ? `${leaderboard[0]?.percentage ?? 0}%`
                  : "0%"}
              </p>

            </div>

          </div>

          {/* Rankings */}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

            <div className="px-6 py-5 border-b border-slate-200">

              <div className="flex items-center gap-3">

                <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center">

                  <Trophy
                    size={22}
                    className="text-amber-600"
                  />

                </div>

                <div>

                  <h2 className="text-xl font-bold text-slate-800">
                    Rankings
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    {selectedQuiz?.title ||
                      "Selected Quiz"}
                  </p>

                </div>

              </div>

            </div>

            {/* Loading */}

            {loadingLeaderboard ? (

              <div className="flex justify-center py-20">

                <Loader2
                  size={35}
                  className="animate-spin text-indigo-600"
                />

              </div>

            ) : leaderboard.length === 0 ? (

              /* Empty */

              <div className="py-20 text-center">

                <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto flex items-center justify-center">

                  <Trophy
                    size={30}
                    className="text-slate-400"
                  />

                </div>

                <h3 className="text-xl font-semibold text-slate-800 mt-5">
                  No Leaderboard Data
                </h3>

                <p className="text-slate-500 mt-2 max-w-md mx-auto">
                  No students have completed this quiz
                  yet, or the leaderboard has not been
                  generated.
                </p>

                <button
                  type="button"
                  onClick={handleGenerateLeaderboard}
                  disabled={generating}
                  className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition disabled:opacity-60"
                >

                  {generating ? (
                    <>
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />

                      Generating...
                    </>
                  ) : (
                    <>
                      <RefreshCw size={18} />

                      Generate Leaderboard
                    </>
                  )}

                </button>

              </div>

            ) : (

              /* Table */

              <div className="overflow-x-auto">

                <table className="w-full">

                  <thead className="bg-slate-50 border-b border-slate-200">

                    <tr>

                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Rank
                      </th>

                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Student
                      </th>

                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Email
                      </th>

                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Score
                      </th>

                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Percentage
                      </th>

                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {leaderboard.map(
                      (item, index) => {

                        const rank =
                          item.rank ??
                          index + 1;

                        return (
                          <tr
                            key={
                              item.id ??
                              `${item.userId}-${index}`
                            }
                            className="hover:bg-slate-50 transition"
                          >

                            {/* Rank */}

                            <td className="px-6 py-5">

                              <div className="flex items-center gap-3">

                                {rank === 1 && (
                                  <Medal
                                    size={23}
                                    className="text-yellow-500"
                                  />
                                )}

                                {rank === 2 && (
                                  <Medal
                                    size={23}
                                    className="text-slate-400"
                                  />
                                )}

                                {rank === 3 && (
                                  <Medal
                                    size={23}
                                    className="text-orange-500"
                                  />
                                )}

                                <span className="font-bold text-slate-700">
                                  #{rank}
                                </span>

                              </div>

                            </td>

                            {/* Student */}

                            <td className="px-6 py-5">

                              <div className="flex items-center gap-3">

                                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">

                                  <User
                                    size={18}
                                    className="text-indigo-600"
                                  />

                                </div>

                                <span className="font-semibold text-slate-800">
                                  {item.user?.name ||
                                    "Unknown Student"}
                                </span>

                              </div>

                            </td>

                            {/* Email */}

                            <td className="px-6 py-5">

                              <div className="flex items-center gap-2 text-slate-500">

                                <Mail size={16} />

                                <span>
                                  {item.user?.email ||
                                    "-"}
                                </span>

                              </div>

                            </td>

                            {/* Score */}

                            <td className="px-6 py-5">

                              <span className="font-bold text-slate-800">
                                {item.score ?? 0}
                              </span>

                            </td>

                            {/* Percentage */}

                            <td className="px-6 py-5">

                              <span className="inline-flex px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 font-semibold text-sm">
                                {item.percentage ??
                                  0}
                                %
                              </span>

                            </td>

                          </tr>
                        );
                      }
                    )}

                  </tbody>

                </table>

              </div>

            )}

          </div>
        </>
      )}

    </div>
  );
};

export default Leaderboard;
