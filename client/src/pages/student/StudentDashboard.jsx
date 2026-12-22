import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Clock,
  Trophy,
  Play,
  Loader2,
  User,
  LogOut,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";

import { getQuizzes } from "../../services/quizService";
import API from "../../services/api";
import ThemeToggle from "../../components/layout/ThemeToggle";
import { logoutUser } from "../../services/authService";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const StudentDashboard = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [recentAttempts, setRecentAttempts] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [difficultyFilter, setDifficultyFilter] = useState("ALL");
  const [durationFilter, setDurationFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("recent");

  //////////////////////////////////////////////////////
  // Load Student Data
  //////////////////////////////////////////////////////

  const loadDashboard = async () => {
    try {
      setLoading(true);

      const storedUser = JSON.parse(
        localStorage.getItem("user") || "null"
      );

      setUser(storedUser);

      const [response, summaryResponse, historyResponse] = await Promise.all([getQuizzes(), API.get("/attempts/summary"), API.get("/attempts")]);
      setSummary(summaryResponse.data.summary);
      setRecentAttempts((historyResponse.data.attempts || []).slice(0, 5));

      console.log("STUDENT QUIZZES:", response);

      const quizList = Array.isArray(response?.quizzes)
        ? response.quizzes
        : Array.isArray(response)
        ? response
        : [];

      // Only published quizzes
      const publishedQuizzes = quizList.filter(
        (quiz) =>
          quiz.status === "PUBLISHED" ||
          quiz.status === "published"
      );

      setQuizzes(publishedQuizzes);
    } catch (error) {
      console.error(
        "STUDENT DASHBOARD ERROR:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to load quizzes"
      );
    } finally {
      setLoading(false);
    }
  };

  //////////////////////////////////////////////////////
  // Initial Load
  //////////////////////////////////////////////////////

  useEffect(() => {
    loadDashboard();
  }, []);

  //////////////////////////////////////////////////////
  // Logout
  //////////////////////////////////////////////////////

  const handleLogout = async () => {
    try { await logoutUser(); } catch { /* local logout still completes */ }
    toast.success("Logged out successfully");
    navigate("/", { replace: true });
  };

  //////////////////////////////////////////////////////
  // Start Quiz
  //////////////////////////////////////////////////////

  const handleStartQuiz = (quizId) => {
    navigate(`/student/quiz-details/${quizId}`);
  };

  //////////////////////////////////////////////////////
  // Loading
  //////////////////////////////////////////////////////

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2
            size={42}
            className="animate-spin text-indigo-600"
          />

          <p className="text-slate-500 font-medium">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  const categories = [...new Set(quizzes.map(q => q.category?.name).filter(Boolean))];
  const visibleQuizzes = quizzes
    .filter(q => `${q.title} ${q.category?.name || ""}`.toLowerCase().includes(search.toLowerCase()))
    .filter(q => categoryFilter === "ALL" || q.category?.name === categoryFilter)
    .filter(q => difficultyFilter === "ALL" || q.difficulty === difficultyFilter)
    .filter(q => durationFilter === "ALL" || (durationFilter === "SHORT" ? q.duration <= 20 : durationFilter === "MEDIUM" ? q.duration > 20 && q.duration <= 40 : q.duration > 40))
    .sort((a,b) => sortBy === "popular" ? (b._count?.attempts || 0) - (a._count?.attempts || 0) : new Date(b.createdAt) - new Date(a.createdAt));

  //////////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////////

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Header */}

      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">

        <div className="max-w-7xl mx-auto px-6 py-4">

          <div className="flex items-center justify-between">

            {/* Logo */}

            <div className="flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg">
                <BookOpen
                  size={23}
                  className="text-white"
                />
              </div>

              <div>
                <h1 className="text-xl font-bold text-slate-800">
                  QuizHub
                </h1>

                <p className="text-xs text-slate-500">
                  Student Portal
                </p>
              </div>

            </div>

            <button onClick={() => navigate("/student/leaderboard")} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">Leaderboard</button>
            <button onClick={() => navigate("/student/history")} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">Attempt History</button>

            <ThemeToggle compact />

            {/* User */}

            <div className="flex items-center gap-4">

              <div className="hidden sm:block text-right">

                <p className="text-sm font-semibold text-slate-800">
                  {user?.name || "Student"}
                </p>

                <p className="text-xs text-slate-500">
                  {user?.email || ""}
                </p>

              </div>

              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                <User
                  size={19}
                  className="text-indigo-600"
                />
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="p-2.5 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition"
                title="Logout"
              >
                <LogOut size={19} />
              </button>

            </div>

          </div>

        </div>

      </header>

      {/* Main */}

      <main className="max-w-7xl mx-auto px-6 py-8">

        <section className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
          {[
            ["Quizzes Attempted", summary?.totalAttempted ?? 0],
            ["Passed", summary?.passed ?? 0],
            ["Failed", summary?.failed ?? 0],
            ["Average Score", `${Number(summary?.averageScore || 0).toFixed(1)}%`],
            ["Highest Score", `${Number(summary?.highestScore || 0).toFixed(1)}%`],
            ["Questions Answered", summary?.totalQuestionsAnswered ?? 0]
          ].map(([label, value]) => <div key={label} className="bg-white rounded-xl p-4 shadow-sm border border-slate-100"><p className="text-xs text-slate-500">{label}</p><p className="text-2xl font-bold text-slate-800 mt-1">{value}</p></div>)}
        </section>

        {/* Welcome */}

        <div className="mb-8">

          <p className="text-sm font-medium text-indigo-600 mb-2">
            Student Dashboard
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-slate-800">
            Welcome back, {user?.name || "Student"} 👋
          </h2>

          <p className="text-slate-500 mt-2">
            Choose a quiz and test your knowledge.
          </p>

        </div>

        {/* Stats */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

          {/* Available Quizzes */}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Available Quizzes
                </p>

                <p className="text-3xl font-bold text-slate-800 mt-2">
                  {quizzes.length}
                </p>
              </div>

              <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                <BookOpen
                  size={23}
                  className="text-indigo-600"
                />
              </div>

            </div>

          </div>

          {/* Quick Start */}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Quiz Mode
                </p>

                <p className="text-lg font-bold text-slate-800 mt-2">
                  Practice & Learn
                </p>
              </div>

              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                <Trophy
                  size={23}
                  className="text-emerald-600"
                />
              </div>

            </div>

          </div>

          {/* Account */}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Account
                </p>

                <p className="text-lg font-bold text-slate-800 mt-2">
                  Active
                </p>
              </div>

              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                <User
                  size={23}
                  className="text-purple-600"
                />
              </div>

            </div>

          </div>

        </div>

        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-4"><h3 className="text-xl font-bold text-slate-800">Recent Attempts</h3><button onClick={()=>navigate("/student/history")} className="text-sm font-semibold text-indigo-600">View all</button></div>
          {recentAttempts.length ? <div className="divide-y">{recentAttempts.map(item=><button key={item.id} onClick={()=>navigate(`/student/results/${item.id}`)} className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 rounded-lg px-2"><span><b className="block text-slate-800">{item.quiz?.title || "Quiz"}</b><small className="text-slate-500">{item.submittedAt ? new Date(item.submittedAt).toLocaleDateString() : ""}</small></span><span className="font-bold text-indigo-600">{Number(item.percentage || 0).toFixed(1)}%</span></button>)}</div> : <p className="text-sm text-slate-500">Your completed quizzes will appear here.</p>}
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
          <h3 className="text-xl font-bold text-slate-800 mb-4">Your Score Trend</h3>
          {recentAttempts.length ? (
            <div className="h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={[...recentAttempts].reverse().map((item,index)=>({attempt:`Attempt ${index+1}`,score:Number(item.percentage||0),quiz:item.quiz?.title||"Quiz"}))}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="attempt"/><YAxis domain={[0,100]}/><Tooltip formatter={(value,name,props)=>[`${Number(value).toFixed(1)}%`,props.payload.quiz]}/><Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={3} dot={{r:4}}/></LineChart></ResponsiveContainer></div>
          ) : <p className="text-sm text-slate-500 py-8">Complete a quiz to see your score trend.</p>}
        </section>

        {/* Quiz Section */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

          {/* Section Header */}

          <div className="px-6 py-5 border-b border-slate-200">

            <div className="flex items-center justify-between">

              <div>

                <h3 className="text-xl font-bold text-slate-800">
                  Available Quizzes
                </h3>

                <p className="text-sm text-slate-500 mt-1">
                  Select a quiz to start your assessment.
                </p>

              </div>

              <div className="hidden sm:flex items-center gap-2 text-indigo-600 text-sm font-medium">
                <BookOpen size={17} />
                {quizzes.length} Available
              </div>

            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-6 border-b">
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search title or category" className="border rounded-xl px-3 py-2"/>
            <select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)} className="border rounded-xl px-3 py-2"><option value="ALL">All categories</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select>
            <select value={difficultyFilter} onChange={e=>setDifficultyFilter(e.target.value)} className="border rounded-xl px-3 py-2"><option value="ALL">All difficulties</option><option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option></select>
            <select value={durationFilter} onChange={e=>setDurationFilter(e.target.value)} className="border rounded-xl px-3 py-2"><option value="ALL">Any duration</option><option value="SHORT">Up to 20 min</option><option value="MEDIUM">21–40 min</option><option value="LONG">Over 40 min</option></select>
            <select value={sortBy} onChange={e=>setSortBy(e.target.value)} className="border rounded-xl px-3 py-2"><option value="recent">Recently added</option><option value="popular">Popularity</option></select>
          </div>

          {/* Empty State */}

          {visibleQuizzes.length === 0 ? (

            <div className="py-20 px-6 text-center">

              <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center">
                <BookOpen
                  size={30}
                  className="text-slate-400"
                />
              </div>

              <h4 className="text-xl font-bold text-slate-800 mt-5">
                No quizzes available
              </h4>

              <p className="text-slate-500 mt-2 max-w-md mx-auto">
                There are currently no published quizzes.
                Please check again later.
              </p>

            </div>

          ) : (

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

              {visibleQuizzes.map((quiz) => (

                <div
                  key={quiz.id}
                  className="group border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-lg transition-all duration-300"
                >

                  {/* Quiz Icon */}

                  <div className="flex items-start justify-between mb-5">

                    <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                      <BookOpen
                        size={23}
                        className="text-indigo-600"
                      />
                    </div>

                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">
                      Available
                    </span>

                  </div>

                  {/* Quiz Title */}

                  <h4 className="text-lg font-bold text-slate-800 line-clamp-2">
                    {quiz.title}
                  </h4>

                  {/* Description */}

                  <p className="text-sm text-slate-500 mt-2 line-clamp-2 min-h-[40px]">
                    {quiz.description ||
                      "Test your knowledge with this quiz."}
                  </p>

                  {/* Category */}

                  {quiz.category && (
                    <div className="mt-4">

                      <span className="inline-flex px-3 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium">
                        {quiz.category.name}
                      </span>

                    </div>
                  )}

                  {/* Quiz Info */}

                  <div className="flex items-center gap-4 mt-5 pt-4 border-t border-slate-100">

                    <div className="flex items-center gap-1.5 text-slate-500 text-sm">
                      <Clock size={15} />
                      {quiz.duration || 0} min
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-500 text-sm">
                      <Trophy size={15} />
                      {quiz.totalMarks || 0} marks
                    </div>

                  </div>

                  {/* Difficulty */}

                  <div className="mt-3">

                    <span
                      className={`text-xs font-semibold ${
                        quiz.difficulty === "HARD"
                          ? "text-red-600"
                          : quiz.difficulty === "MEDIUM"
                          ? "text-orange-600"
                          : "text-emerald-600"
                      }`}
                    >
                      {quiz.difficulty || "EASY"}
                    </span>

                  </div>

                  {/* Start Button */}

                  <button
                    type="button"
                    onClick={() =>
                      handleStartQuiz(quiz.id)
                    }
                    className="w-full mt-5 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-all"
                  >
                    <Play size={17} />

                    View Details

                    <ChevronRight
                      size={17}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </button>

                </div>

              ))}

            </div>

          )}

        </div>

      </main>

    </div>
  );
};

export default StudentDashboard;