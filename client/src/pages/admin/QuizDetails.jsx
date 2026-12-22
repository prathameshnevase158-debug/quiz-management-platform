import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Loader2,
  Plus, Upload,
} from "lucide-react";
import toast from "react-hot-toast";

import { getQuizById } from "../../services/quizService";
import API from "../../services/api";

const QuizDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);

  // =====================================================
  // LOAD QUIZ
  // =====================================================

  const loadQuiz = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getQuizById(id);

      console.log("QUIZ DETAILS:", response);

      setQuiz(response?.quiz || null);
    } catch (error) {
      console.error("QUIZ DETAILS ERROR:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to load quiz"
      );

      setQuiz(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    loadQuiz();
  }, [loadQuiz]);

  // =====================================================
  // ADD QUESTION
  // =====================================================

  const handleAddQuestion = () => {
    // Open Question Bank with Quiz ID
    navigate(`/dashboard/questions?quizId=${id}`);
  };

  const handleImportQuestions = async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    try {
      setImporting(true);
      const response = await API.post(`/quizzes/${id}/questions/import`, form);
      toast.success(response.data.message || "Questions imported");
      await loadQuiz();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Question import failed");
    } finally {
      setImporting(false);
      event.target.value = "";
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2
          size={40}
          className="animate-spin text-indigo-600"
        />
      </div>
    );
  }

  // =====================================================
  // QUIZ NOT FOUND
  // =====================================================

  if (!quiz) {
    return (
      <div className="bg-white rounded-2xl shadow p-10 text-center">
        <BookOpen
          size={50}
          className="mx-auto text-gray-300"
        />

        <h2 className="text-2xl font-bold mt-4">
          Quiz Not Found
        </h2>

        <button
          onClick={() =>
            navigate("/dashboard/quizzes")
          }
          className="mt-6 px-5 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
        >
          Back to Quizzes
        </button>
      </div>
    );
  }

  // =====================================================
  // QUIZ QUESTIONS
  // =====================================================

  const quizQuestions = Array.isArray(
    quiz.quizQuestions
  )
    ? quiz.quizQuestions
    : [];

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="space-y-6">

      {/* BACK */}

      <button
        onClick={() =>
          navigate("/dashboard/quizzes")
        }
        className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition"
      >
        <ArrowLeft size={18} />
        Back to Quizzes
      </button>

      {/* QUIZ HEADER */}

      <div className="bg-white rounded-2xl shadow p-6">

        <div className="flex justify-between items-start gap-4">

          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {quiz.title}
            </h1>

            <p className="text-slate-500 mt-2">
              {quiz.description || "No description"}
            </p>
          </div>

          <span className="shrink-0 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 font-medium">
            {quiz.difficulty || "-"}
          </span>

        </div>

        {/* QUIZ INFO */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">

          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-sm text-slate-500">
              Category
            </p>

            <p className="font-semibold mt-1">
              {quiz.category?.name || "-"}
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-sm text-slate-500">
              Duration
            </p>

            <p className="font-semibold mt-1">
              {quiz.duration || 0} Minutes
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-sm text-slate-500">
              Total Marks
            </p>

            <p className="font-semibold mt-1">
              {quiz.totalMarks || 0}
            </p>
          </div>

        </div>
      </div>

      {/* QUESTIONS */}

      <div className="bg-white rounded-2xl shadow p-6">

        {/* HEADER */}

        <div className="flex justify-between items-center gap-4">

          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Questions
            </h2>

            <p className="text-slate-500 mt-1">
              {quizQuestions.length} question
              {quizQuestions.length !== 1
                ? "s"
                : ""}{" "}
              added
            </p>
          </div>

          <a href="/question-import-template.csv" download className="px-4 py-3 rounded-xl border text-sm hover:bg-slate-50">Download CSV Template</a>
          <label className={`px-5 py-3 rounded-xl border cursor-pointer flex items-center gap-2 ${importing ? "opacity-50 pointer-events-none" : "hover:bg-slate-50"}`}>
            <Upload size={18}/>{importing ? "Importing..." : "Import CSV / Excel"}
            <input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleImportQuestions} disabled={importing}/>
          </label>
          <button
            type="button"
            onClick={handleAddQuestion}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition flex items-center gap-2"
          >
            <Plus size={18} />
            Add Question
          </button>

        </div>

        {/* QUESTION LIST */}

        <div className="mt-6">

          {quizQuestions.length > 0 ? (

            <div className="space-y-4">

              {quizQuestions.map(
                (item, index) => (

                  <div
                    key={
                      item.id ??
                      item.question?.id ??
                      index
                    }
                    className="border border-slate-200 rounded-xl p-5 hover:bg-slate-50 transition"
                  >

                    <div className="flex justify-between items-start gap-4">

                      <div className="flex-1">

                        <h3 className="font-semibold text-slate-800">
                          <span className="mr-2">
                            {index + 1}.
                          </span>

                          {item.question?.questionText ||
                            "Question text unavailable"}
                        </h3>

                        <div className="flex items-center gap-3 mt-3 flex-wrap">

                          <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-medium">
                            {item.question?.questionType ===
                            "MULTIPLE_CHOICE"
                              ? "Multiple Choice"
                              : "Single Choice"}
                          </span>

                          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                            {item.question?.difficulty ||
                              "-"}
                          </span>

                        </div>

                      </div>

                      <span className="shrink-0 text-sm font-medium text-slate-500">
                        {item.question?.marks ?? 0} Marks
                      </span>

                    </div>

                  </div>

                )
              )}

            </div>

          ) : (

            <div className="text-center py-16">

              <BookOpen
                size={50}
                className="mx-auto text-gray-300"
              />

              <h3 className="text-xl font-semibold mt-4">
                No Questions Added
              </h3>

              <p className="text-slate-500 mt-2">
                Select questions from your Question Bank.
              </p>

              <button
                type="button"
                onClick={handleAddQuestion}
                className="mt-5 px-5 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 flex items-center gap-2 mx-auto"
              >
                <Plus size={18} />
                Select Questions
              </button>

            </div>

          )}

        </div>
      </div>

    </div>
  );
};

export default QuizDetails;