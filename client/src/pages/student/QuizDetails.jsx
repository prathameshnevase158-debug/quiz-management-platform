import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, Play, Loader2 } from "lucide-react";
import { getQuizById } from "../../services/quizService";
import toast from "react-hot-toast";

export default function StudentQuizDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz,setQuiz] = useState(null);
  const [loading,setLoading] = useState(true);
  useEffect(() => {
    getQuizById(id).then(data => setQuiz(data.quiz))
      .catch(error => toast.error(error?.response?.data?.message || "Unable to load quiz details"))
      .finally(() => setLoading(false));
  },[id]);
  if(loading) return <div className="min-h-screen grid place-items-center"><Loader2 className="animate-spin"/></div>;
  if(!quiz) return <div className="min-h-screen grid place-items-center">Quiz not found</div>;
  return <main className="min-h-screen bg-slate-100 p-5 md:p-10"><div className="max-w-3xl mx-auto">
    <button onClick={()=>navigate("/student")} className="flex items-center gap-2 text-indigo-700 mb-6"><ArrowLeft size={18}/> Back to quizzes</button>
    <section className="bg-white rounded-2xl shadow-sm p-7">
      <div className="w-14 h-14 rounded-xl bg-indigo-100 text-indigo-600 grid place-items-center"><BookOpen size={28}/></div>
      {quiz.thumbnailUrl && <img src={quiz.thumbnailUrl} alt="" className="w-full max-h-56 object-cover rounded-xl mt-5"/>}
      <h1 className="text-3xl font-bold text-slate-800 mt-5">{quiz.title}</h1>
      <p className="text-slate-600 mt-3">{quiz.description || "Test your knowledge with this assessment."}</p>
      {quiz.instructions && <div className="mt-5 p-4 bg-amber-50 rounded-xl"><b>Instructions</b><p className="mt-1 text-sm">{quiz.instructions}</p></div>}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-7">
        {[["Category",quiz.category?.name || "—"],["Difficulty",quiz.difficulty],["Questions",quiz.quizQuestions?.length || 0],["Duration",`${quiz.duration} minutes`],["Passing Score",`${quiz.passingPercentage ?? 60}%`],["Maximum Attempts",quiz.maxAttempts > 0 ? quiz.maxAttempts : "Unlimited"]].map(([label,value])=><div key={label} className="p-4 rounded-xl bg-slate-50"><p className="text-xs text-slate-500">{label}</p><p className="font-bold mt-1">{value}</p></div>)}
      </div>
      <div className="mt-5 text-sm text-slate-500 space-y-1">
        {quiz.negativeMarking && <p>Negative marking: {quiz.negativeMarks} marks deducted per incorrect answer.</p>}
        {quiz.randomizeQuestions && <p>Question order will be randomized for each attempt.</p>}
        {quiz.randomizeOptions && <p>Answer options will be randomized for each attempt.</p>}
        {quiz.startsAt && <p>Available from: {new Date(quiz.startsAt).toLocaleString()}</p>}
        {quiz.endsAt && <p>Available until: {new Date(quiz.endsAt).toLocaleString()}</p>}
      </div>
      <button disabled={!quiz.quizQuestions?.length} onClick={()=>navigate(`/student/quiz/${quiz.id}`)} className="mt-7 w-full flex justify-center items-center gap-2 rounded-xl bg-indigo-600 text-white py-4 font-semibold disabled:opacity-50"><Play size={18}/> Start Quiz</button>
    </section>
  </div></main>;
}
