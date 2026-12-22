import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Search, Loader2, X, CheckCircle2, XCircle, FileText } from "lucide-react";
import API from "../../services/api";
import toast from "react-hot-toast";

export default function AdminAttempts() {
  const [attempts,setAttempts] = useState([]);
  const [search,setSearch] = useState("");
  const [loading,setLoading] = useState(true);
  const [selected,setSelected] = useState(null);
  const [detailLoading,setDetailLoading] = useState(false);

  const loadAttempts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await API.get("/admin/attempts");
      setAttempts(response.data.attempts || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to load quiz attempts");
    } finally { setLoading(false); }
  }, []);
  useEffect(()=>{ loadAttempts(); },[loadAttempts]);

  const filtered = useMemo(()=>attempts.filter(attempt =>
    `${attempt.user?.name || ""} ${attempt.user?.email || ""} ${attempt.quiz?.title || ""}`.toLowerCase().includes(search.toLowerCase())
  ),[attempts,search]);

  const viewAttempt = async id => {
    try {
      setDetailLoading(true);
      const response = await API.get(`/admin/attempts/${id}`);
      setSelected(response.data.attempt);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to load attempt details");
    } finally { setDetailLoading(false); }
  };

  const downloadCertificate = async id => {
    try {
      const response = await API.get(`/certificates/${id}/download`,{responseType:"blob"});
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href=url; link.download=`certificate-${id}.pdf`;
      document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
    } catch { toast.error("Certificate is not available for this attempt"); }
  };

  return <div className="space-y-6">
    <header><h1 className="text-3xl font-bold">Quiz Attempts</h1><p className="text-slate-500 mt-2">Review completed student assessments and individual results.</p></header>
    <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="relative"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search student, email or quiz" className="w-full border rounded-xl py-3 pl-11 pr-4"/></div>
      {loading ? <div className="py-16 grid place-items-center"><Loader2 className="animate-spin text-indigo-600"/></div> :
      <div className="overflow-x-auto mt-5"><table className="w-full text-left">
        <thead><tr className="bg-slate-50 text-sm text-slate-500"><th className="p-3">Student</th><th className="p-3">Quiz</th><th className="p-3">Submitted</th><th className="p-3">Score</th><th className="p-3">Status</th><th className="p-3">Details</th></tr></thead>
        <tbody>{filtered.length ? filtered.map(attempt=><tr key={attempt.id} className="border-t">
          <td className="p-3"><b>{attempt.user?.name}</b><small className="block text-slate-500">{attempt.user?.email}</small></td>
          <td className="p-3">{attempt.quiz?.title}</td>
          <td className="p-3 text-sm">{attempt.submittedAt?new Date(attempt.submittedAt).toLocaleString():"—"}</td>
          <td className="p-3 font-semibold">{Number(attempt.percentage||0).toFixed(1)}%</td>
          <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${attempt.result?.isPassed?"bg-emerald-100 text-emerald-700":"bg-rose-100 text-rose-700"}`}>{attempt.result?.isPassed?"PASSED":"FAILED"}</span></td>
          <td className="p-3"><button onClick={()=>viewAttempt(attempt.id)} className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50" title="View result details"><Eye size={18}/></button></td>
        </tr>) : <tr><td colSpan={6} className="text-center py-14 text-slate-500">No completed attempts found.</td></tr>}</tbody>
      </table></div>}
    </section>

    {detailLoading && <div className="fixed inset-0 z-40 bg-black/30 grid place-items-center"><Loader2 className="animate-spin text-white" size={36}/></div>}
    {selected && <div className="fixed inset-0 z-50 bg-black/50 p-4 flex items-center justify-center">
      <section className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-4"><div><h2 className="text-2xl font-bold">{selected.quiz?.title}</h2><p className="text-sm text-slate-500">{selected.user?.name} · {selected.user?.email}</p></div><button onClick={()=>setSelected(null)}><X/></button></div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 my-6">
          {[["Score",`${Number(selected.percentage||0).toFixed(1)}%`],["Marks",`${selected.result?.obtainedMarks ?? selected.score}/${selected.result?.totalMarks ?? selected.totalMarks}`],["Correct",selected.correctAnswers ?? 0],["Incorrect",selected.incorrectAnswers ?? 0],["Unanswered",selected.unanswered ?? 0]].map(([label,value])=><div key={label} className="bg-slate-50 rounded-xl p-3"><p className="text-xs text-slate-500">{label}</p><p className="font-bold text-lg mt-1">{value}</p></div>)}
        </div>
        <div className="flex items-center justify-between gap-3 mb-4"><h3 className="font-bold text-lg">Answer Review</h3>{selected.certificate && <button onClick={()=>downloadCertificate(selected.id)} className="text-sm text-indigo-600 font-semibold flex items-center gap-2"><FileText size={17}/> Download Certificate</button>}</div>
        <div className="space-y-3">{selected.answers?.map((answer,index)=><article key={answer.questionId} className="border rounded-xl p-4">
          <div className="flex items-start gap-2"><span className="font-bold">{index+1}.</span><p className="font-semibold flex-1">{answer.question}</p>{answer.isCorrect?<CheckCircle2 className="text-emerald-600"/>:<XCircle className="text-rose-600"/>}</div>
          <p className="text-sm mt-2">Selected: <b>{answer.selectedOptions?.join(", ") || answer.answerText || answer.selectedOption || "Not answered"}</b></p>
          <p className="text-sm mt-1">Correct: <b>{answer.correctOptions?.join(", ") || answer.correctAnswer || "—"}</b></p>
          {answer.explanation && <p className="text-sm text-slate-500 mt-2">Explanation: {answer.explanation}</p>}
          <p className="text-xs text-slate-500 mt-2">Marks: {answer.marksObtained ?? 0} / {answer.marks}</p>
        </article>)}</div>
      </section>
    </div>}
  </div>;
}
