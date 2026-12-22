import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../../services/api";
import { ArrowLeft, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function AttemptResult() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    API.get(`/attempts/${id}`).then(({ data }) => setAttempt(data.attempt))
      .catch(e => { toast.error(e?.response?.data?.message || "Could not load result"); navigate("/student/history"); })
      .finally(() => setLoading(false));
  }, [id, navigate]);
  if (loading) return <div className="min-h-screen grid place-items-center"><Loader2 className="animate-spin"/></div>;
  if (!attempt) return null;
  const result = attempt.result;
  const downloadCertificate = async () => {
    try {
      const response = await API.get(`/certificates/${id}/download`, { responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `certificate-${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch { toast.error("Unable to download certificate"); }
  };
  return <main className="min-h-screen bg-slate-100 p-5 md:p-10"><div className="max-w-4xl mx-auto">
    <button onClick={() => navigate("/student")} className="flex items-center gap-2 text-indigo-700 mb-6"><ArrowLeft size={18}/> Dashboard</button>
    <section className="bg-white rounded-2xl shadow-sm p-7">
      <h1 className="text-2xl font-bold">{attempt.quiz?.title} — Result</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-6">
        {[["Score",`${Number(result?.percentage || 0).toFixed(1)}%`],["Obtained",`${result?.obtainedMarks ?? 0}/${result?.totalMarks ?? 0}`],["Correct / Incorrect",`${attempt.correctAnswers ?? 0} / ${attempt.incorrectAnswers ?? 0}`],["Unanswered",attempt.unanswered ?? 0],["Status",result?.isPassed ? "PASSED" : "FAILED"],["Time Taken",`${Math.floor((attempt.timeTaken || 0)/60)}m ${(attempt.timeTaken || 0)%60}s`]].map(([label,value])=><div key={label} className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{label}</p><p className="font-bold mt-1">{value}</p></div>)}
      </div>
      {result?.isPassed && attempt.certificate && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 mb-6 flex flex-wrap items-center justify-between gap-3">
          <div><p className="font-bold text-emerald-800">Certificate earned!</p><p className="text-sm text-emerald-700">Certificate No: {attempt.certificate.certificateNo}</p></div>
          <button onClick={downloadCertificate} className="rounded-xl bg-emerald-600 text-white px-5 py-3 font-semibold">Download Certificate PDF</button>
        </div>
      )}
      <h2 className="text-xl font-bold mb-4">Answer Review</h2>
      <div className="space-y-4">{attempt.answers?.map((a,i)=><article key={a.questionId} className="border rounded-xl p-5">
        <div className="flex gap-2 items-start"><span className="font-bold">{i+1}.</span><p className="font-semibold flex-1">{a.question}</p>{a.isCorrect ? <CheckCircle2 className="text-emerald-600"/> : <XCircle className="text-red-600"/>}</div>
        {a.imageUrl && <img src={a.imageUrl} alt="Question reference" className="max-h-48 rounded-lg mt-3"/>}
        <p className="text-sm mt-3">Your answer: <b>{a.selectedOptions?.join(", ") || a.answerText || a.selectedOption || "Not answered"}</b></p>
        <p className="text-sm mt-1">Correct answer: <b>{a.correctOptions?.join(", ") || a.correctAnswer || "Not available"}</b></p>
        <p className="text-xs text-slate-500 mt-1">Marks earned: {a.marksObtained ?? 0} / {a.marks}</p>
        {a.explanation && <p className="text-sm text-slate-500 mt-2">Explanation: {a.explanation}</p>}
      </article>)}</div>
      <button onClick={() => navigate("/student/history")} className="mt-6 px-5 py-3 rounded-xl bg-indigo-600 text-white">View Attempt History</button>
    </section>
  </div></main>;
}
