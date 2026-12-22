import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trophy, Loader2, Medal } from "lucide-react";
import API from "../../services/api";
import toast from "react-hot-toast";

export default function StudentLeaderboard() {
  const navigate = useNavigate();
  const [rows,setRows] = useState([]);
  const [period,setPeriod] = useState("all");
  const [sort,setSort] = useState("average");
  const [categoryId,setCategoryId] = useState("");
  const [categories,setCategories] = useState([]);
  const [loading,setLoading] = useState(true);
  useEffect(()=>{ API.get("/categories").then(r=>setCategories(r.data.categories || [] )).catch(()=>{}); },[]);
  useEffect(()=>{
    setLoading(true);
    API.get("/leaderboard",{params:{period,sort,...(categoryId?{categoryId}:{})}})
      .then(r=>setRows(r.data.leaderboard || []))
      .catch(e=>toast.error(e?.response?.data?.message || "Unable to load leaderboard"))
      .finally(()=>setLoading(false));
  },[period,sort,categoryId]);
  return <main className="min-h-screen bg-slate-100 p-5 md:p-10"><div className="max-w-5xl mx-auto">
    <button onClick={()=>navigate("/student")} className="flex items-center gap-2 text-indigo-700 mb-6"><ArrowLeft size={18}/> Dashboard</button>
    <section className="bg-white rounded-2xl shadow-sm p-6">
      <div className="flex items-center gap-3"><Trophy className="text-amber-500" size={30}/><div><h1 className="text-2xl font-bold">Leaderboard</h1><p className="text-sm text-slate-500">Compare student performance</p></div></div>
      <div className="grid sm:grid-cols-3 gap-3 mt-6">
        <select value={period} onChange={e=>setPeriod(e.target.value)} className="border rounded-xl p-3"><option value="all">All time</option><option value="month">Last 30 days</option><option value="week">Last 7 days</option></select>
        <select value={sort} onChange={e=>setSort(e.target.value)} className="border rounded-xl p-3"><option value="average">Average score</option><option value="highest">Highest score</option><option value="completed">Quizzes completed</option></select>
        <select value={categoryId} onChange={e=>setCategoryId(e.target.value)} className="border rounded-xl p-3"><option value="">All categories</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </div>
      {loading ? <div className="py-16 text-center"><Loader2 className="animate-spin mx-auto"/></div> : rows.length===0 ? <p className="text-center py-16 text-slate-500">No leaderboard results yet.</p> :
        <div className="overflow-x-auto mt-6"><table className="w-full text-left"><thead><tr className="bg-slate-50 text-sm text-slate-500"><th className="p-3">Rank</th><th className="p-3">Student</th><th className="p-3">Average</th><th className="p-3">Highest</th><th className="p-3">Completed</th></tr></thead><tbody>{rows.map(row=><tr key={row.user.id} className="border-t"><td className="p-3 font-bold">{row.rank<=3?<Medal className="text-amber-500"/>:`#${row.rank}`}</td><td className="p-3 font-medium">{row.user.name}</td><td className="p-3">{Number(row.averageScore).toFixed(1)}%</td><td className="p-3">{Number(row.highestScore).toFixed(1)}%</td><td className="p-3">{row.quizzesCompleted}</td></tr>)}</tbody></table></div>}
    </section>
  </div></main>;
}
