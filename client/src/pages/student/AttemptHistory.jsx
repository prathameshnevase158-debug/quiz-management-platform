import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";
import { ArrowLeft, History, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function AttemptHistory() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  useEffect(() => {
    API.get("/attempts").then(({ data }) => setAttempts(data.attempts || []))
      .catch(e => toast.error(e?.response?.data?.message || "Could not load history"))
      .finally(() => setLoading(false));
  }, []);
  return <main className="min-h-screen bg-slate-100 p-5 md:p-10">
    <div className="max-w-5xl mx-auto">
      <button onClick={() => navigate("/student")} className="flex items-center gap-2 text-indigo-700 mb-6"><ArrowLeft size={18}/> Back to Dashboard</button>
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h1 className="text-2xl font-bold flex items-center gap-2"><History/> Quiz Attempt History</h1>
        {loading ? <div className="py-16 text-center"><Loader2 className="animate-spin mx-auto"/></div> :
          attempts.length === 0 ? <p className="py-14 text-center text-slate-500">No completed attempts yet.</p> :
          <div className="overflow-x-auto mt-6"><table className="w-full text-left">
            <thead><tr className="bg-slate-50 text-slate-500 text-sm"><th className="p-3">Quiz</th><th className="p-3">Date</th><th className="p-3">Score</th><th className="p-3">Status</th><th className="p-3">Review</th></tr></thead>
            <tbody>{attempts.map(a => <tr key={a.id} className="border-t">
              <td className="p-3 font-medium">{a.quiz?.title}</td>
              <td className="p-3">{a.submittedAt ? new Date(a.submittedAt).toLocaleDateString() : "—"}</td>
              <td className="p-3">{Number(a.percentage || 0).toFixed(1)}%</td>
              <td className="p-3"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${a.result?.isPassed ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>{a.result?.isPassed ? "PASSED" : "FAILED"}</span></td>
              <td className="p-3"><button onClick={() => navigate(`/student/results/${a.id}`)} className="text-indigo-600 font-semibold">Review</button></td>
            </tr>)}</tbody>
          </table></div>}
      </div>
    </div>
  </main>;
}
