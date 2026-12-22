import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users, BookOpen, FolderKanban, FileQuestion, ClipboardList,
  CheckCircle2, XCircle, BarChart3, Plus, RefreshCw, Loader2, Eye
} from "lucide-react";
import API from "../../services/api";
import toast from "react-hot-toast";

export default function Dashboard() {
  const navigate = useNavigate();
  const [data,setData] = useState(null);
  const [loading,setLoading] = useState(true);
  const [refreshing,setRefreshing] = useState(false);

  const loadDashboard = useCallback(async (quiet=false) => {
    try {
      if (quiet) setRefreshing(true); else setLoading(true);
      const response = await API.get("/admin/dashboard");
      setData(response.data);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to load Admin dashboard");
    } finally { setLoading(false); setRefreshing(false); }
  }, []);
  useEffect(()=>{ loadDashboard(); },[loadDashboard]);

  const stats = data?.statistics || {};
  const cards = [
    ["Students",stats.totalStudents ?? 0,Users,"from-indigo-500 to-purple-600"],
    ["Total Quizzes",stats.totalQuizzes ?? 0,BookOpen,"from-cyan-500 to-blue-600"],
    ["Published",stats.publishedQuizzes ?? 0,CheckCircle2,"from-emerald-500 to-green-600"],
    ["Draft",stats.draftQuizzes ?? 0,FileQuestion,"from-amber-500 to-orange-600"],
    ["Unpublished",stats.unpublishedQuizzes ?? 0,BookOpen,"from-slate-500 to-slate-700"],
    ["Categories",stats.totalCategories ?? 0,FolderKanban,"from-violet-500 to-fuchsia-600"],
    ["Questions",stats.totalQuestions ?? 0,FileQuestion,"from-sky-500 to-cyan-600"],
    ["Quiz Attempts",stats.totalAttempts ?? 0,ClipboardList,"from-blue-600 to-indigo-700"],
    ["Average Score",`${Number(stats.averageScore || 0).toFixed(1)}%`,BarChart3,"from-teal-500 to-emerald-600"],
    ["Passed",stats.passedAttempts ?? 0,CheckCircle2,"from-green-600 to-lime-600"],
    ["Failed",stats.failedAttempts ?? 0,XCircle,"from-rose-500 to-red-600"]
  ];

  if (loading) return <div className="min-h-[50vh] grid place-items-center"><Loader2 className="animate-spin text-indigo-600" size={34}/></div>;
  if (!data) return <div className="bg-white rounded-2xl p-8 text-center"><p>Dashboard data is unavailable.</p><button onClick={()=>loadDashboard()} className="mt-4 px-5 py-2 rounded-xl bg-indigo-600 text-white">Retry</button></div>;

  return <div className="space-y-8">
    <section className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 text-white p-7 md:p-10 shadow-xl flex flex-wrap items-center justify-between gap-5">
      <div><p className="text-indigo-100">Platform overview</p><h1 className="text-3xl md:text-4xl font-bold mt-2">Welcome Back, Admin</h1><p className="mt-3 text-indigo-100">Live statistics and recent platform activity.</p></div>
      <div className="flex flex-wrap gap-3">
        <button onClick={()=>loadDashboard(true)} disabled={refreshing} className="rounded-xl bg-white/15 px-4 py-3 flex items-center gap-2"><RefreshCw size={17} className={refreshing?"animate-spin":""}/> Refresh</button>
        <button onClick={()=>navigate("/dashboard/quizzes")} className="rounded-xl bg-white text-indigo-700 px-5 py-3 font-semibold flex items-center gap-2"><Plus size={18}/> Create Quiz</button>
      </div>
    </section>

    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map(([label,value,Icon,gradient],index)=><motion.div key={label} initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{delay:index*.025}} className={`rounded-2xl bg-gradient-to-r ${gradient} p-5 text-white shadow-lg`}>
        <div className="flex justify-between items-center"><div><p className="text-white/80 text-sm">{label}</p><p className="text-3xl font-bold mt-2">{value}</p></div><div className="w-12 h-12 rounded-xl bg-white/20 grid place-items-center"><Icon size={24}/></div></div>
      </motion.div>)}
    </section>

    <div className="flex justify-between items-center gap-3"><h2 className="text-2xl font-bold">Recent Activity</h2><button onClick={()=>navigate("/dashboard/analytics")} className="text-indigo-600 font-semibold flex items-center gap-2">Open Analytics <Eye size={17}/></button></div>
    <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-bold text-lg mb-4">Recent Students</h3>
        {data.recentUsers?.length ? <div className="space-y-4">{data.recentUsers.map(user=><div key={user.id} className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="font-semibold truncate">{user.name}</p><p className="text-xs text-slate-500 truncate">{user.email}</p></div><span className="text-xs text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</span></div>)}</div> : <p className="text-sm text-slate-500">No recent registrations.</p>}
        <button onClick={()=>navigate("/dashboard/users")} className="mt-5 text-indigo-600 text-sm font-semibold">Manage Students</button>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-bold text-lg mb-4">Recent Quizzes</h3>
        {data.recentQuizzes?.length ? <div className="space-y-4">{data.recentQuizzes.map(quiz=><div key={quiz.id} className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="font-semibold truncate">{quiz.title}</p><p className="text-xs text-slate-500">{quiz.category?.name || "Uncategorized"}</p></div><span className={`text-xs rounded-full px-2 py-1 ${quiz.status==="PUBLISHED"?"bg-emerald-100 text-emerald-700":"bg-slate-100 text-slate-600"}`}>{quiz.status}</span></div>)}</div> : <p className="text-sm text-slate-500">No quizzes created.</p>}
        <button onClick={()=>navigate("/dashboard/quizzes")} className="mt-5 text-indigo-600 text-sm font-semibold">Manage Quizzes</button>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-bold text-lg mb-4">Recent Quiz Attempts</h3>
        {data.recentAttempts?.length ? <div className="space-y-4">{data.recentAttempts.map(attempt=><div key={attempt.id} className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="font-semibold truncate">{attempt.user?.name}</p><p className="text-xs text-slate-500 truncate">{attempt.quiz?.title}</p></div><span className="text-sm font-bold">{Number(attempt.percentage||0).toFixed(1)}%</span></div>)}</div> : <p className="text-sm text-slate-500">No completed attempts yet.</p>}
        <button onClick={()=>navigate("/dashboard/leaderboard")} className="mt-5 text-indigo-600 text-sm font-semibold">View Leaderboard</button>
      </div>
    </section>
  </div>;
}
