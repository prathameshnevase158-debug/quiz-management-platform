import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Loader2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Send,
} from "lucide-react";
import toast from "react-hot-toast";

import { getQuizById } from "../../services/quizService";
import API from "../../services/api";

const QuizAttempt = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [timeLeft, setTimeLeft] = useState(0);

  //////////////////////////////////////////////////////
  // LOAD QUIZ + CREATE ATTEMPT
  //////////////////////////////////////////////////////

  const loadQuiz = useCallback(async () => {
    try {
      setLoading(true);
      const attemptResponse = await API.post(`/quizzes/${id}/start`);
      const createdAttempt = attemptResponse?.data?.attempt;
      if (!createdAttempt) throw new Error("Unable to create quiz attempt");
      setAttempt(createdAttempt);
      if (attemptResponse.data.expired) {
        navigate(`/student/results/${createdAttempt.id}`);
        return;
      }
      const quizResponse = await getQuizById(id);
      const loadedQuiz = quizResponse?.quiz;
      if (!loadedQuiz) throw new Error("Quiz not found");
      setQuiz(loadedQuiz);
      const original = Array.isArray(loadedQuiz.quizQuestions) ? loadedQuiz.quizQuestions : [];
      const orderedIds = Array.isArray(createdAttempt.questionOrder) ? createdAttempt.questionOrder.map(Number) : [];
      const orderedQuestions = orderedIds.length
        ? orderedIds.map(questionId => original.find(item => Number(item.questionId || item.question?.id) === questionId)).filter(Boolean)
        : original;
      const optionOrder = createdAttempt.optionOrder || {};
      const finalQuestions = orderedQuestions.map(item => {
        const question = item.question;
        const ids = optionOrder[String(question.id)] || [];
        const options = ids.length ? ids.map(optionId => question.options.find(option => Number(option.id) === Number(optionId))).filter(Boolean) : question.options;
        return { ...item, question: { ...question, options } };
      });
      setQuestions(finalQuestions);
      const elapsed = Math.floor((Date.now() - new Date(createdAttempt.startedAt).getTime()) / 1000);
      setTimeLeft(Math.max(0, Number(createdAttempt.durationMinutes || loadedQuiz.duration || 0) * 60 - elapsed));
      const saved = {};
      const typeByQuestion = new Map(finalQuestions.map(item => [item.question.id, item.question.questionType]));
      (createdAttempt.answers || []).forEach(answer => {
        if (typeByQuestion.get(answer.questionId) === "MULTIPLE_CHOICE") saved[answer.questionId] = (answer.selectedOptionIds || (answer.optionId ? [answer.optionId] : [])).map(Number);
        else if (answer.optionId) saved[answer.questionId] = Number(answer.optionId);
        else if (answer.textAnswer) saved[answer.questionId] = answer.textAnswer;
      });
      setSelectedAnswers(saved);
    } catch (error) {
      console.error("QUIZ ATTEMPT ERROR:", error);
      toast.error(error?.response?.data?.message || error?.message || "Failed to start quiz");
      navigate("/student");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  //////////////////////////////////////////////////////
  // INITIAL LOAD
  //////////////////////////////////////////////////////

  useEffect(() => {
    loadQuiz();
  }, [loadQuiz]);

  //////////////////////////////////////////////////////
  // TIMER
  //////////////////////////////////////////////////////


  //////////////////////////////////////////////////////
  // FORMAT TIME
  //////////////////////////////////////////////////////

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(
      2,
      "0"
    )}:${String(remainingSeconds).padStart(
      2,
      "0"
    )}`;
  };

  //////////////////////////////////////////////////////
  // CURRENT QUESTION
  //////////////////////////////////////////////////////

  const currentQuestion =
    questions[currentIndex]?.question;

  //////////////////////////////////////////////////////
  // SELECT ANSWER
  //////////////////////////////////////////////////////

  const handleSaveAnswer = async (payload, displayValue) => {
    if (!attempt || !currentQuestion || saving) return;
    const questionId = currentQuestion.id;
    setSelectedAnswers(previous => ({ ...previous, [questionId]: displayValue }));
    try {
      setSaving(true);
      await API.post("/answers", { attemptId: attempt.id, questionId, ...payload });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save answer");
      const saved = (attempt.answers || []).find(answer => answer.questionId === questionId);
      setSelectedAnswers(previous => {
        const next = { ...previous };
        if (saved?.selectedOptionIds?.length > 1) next[questionId] = saved.selectedOptionIds;
        else if (saved?.optionId) next[questionId] = saved.optionId;
        else if (saved?.textAnswer) next[questionId] = saved.textAnswer;
        else delete next[questionId];
        return next;
      });
    } finally {
      setSaving(false);
    }
  };
  const handleSelectAnswer = optionId => handleSaveAnswer({ optionId }, Number(optionId));
  const handleToggleMultiple = optionId => {
    const existing = Array.isArray(selectedAnswers[currentQuestion.id]) ? selectedAnswers[currentQuestion.id] : [];
    const next = existing.includes(Number(optionId)) ? existing.filter(id => id !== Number(optionId)) : [...existing, Number(optionId)];
    return handleSaveAnswer({ optionIds: next }, next);
  };
  const handleTextAnswer = value => handleSaveAnswer({ textAnswer: value }, value);

  //////////////////////////////////////////////////////
  // NEXT
  //////////////////////////////////////////////////////

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((previous) => previous + 1);
    }
  };

  //////////////////////////////////////////////////////
  // PREVIOUS
  //////////////////////////////////////////////////////

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((previous) => previous - 1);
    }
  };

  //////////////////////////////////////////////////////
  // SUBMIT QUIZ
  //////////////////////////////////////////////////////

  const handleSubmitQuiz = useCallback(async () => {
    if (!attempt || submitting) {
      return;
    }

    try {
      setSubmitting(true);

      const response = await API.post(
        `/quizzes/${id}/submit`,
        { attemptId: attempt.id }
      );

      toast.success(
        response?.data?.message ||
          "Quiz submitted successfully"
      );

      navigate(`/student/results/${attempt.id}`);
    } catch (error) {
      console.error("SUBMIT QUIZ ERROR:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to submit quiz"
      );
    } finally {
      setSubmitting(false);
    }
  }, [attempt, submitting, navigate, id]);


  useEffect(() => {
    if (loading || !attempt) return;
    if (timeLeft <= 0) {
      handleSubmitQuiz();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(previous => Math.max(0, previous - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, attempt, timeLeft, submitting, handleSubmitQuiz]);


  //////////////////////////////////////////////////////
  // CONFIRM SUBMIT
  //////////////////////////////////////////////////////

  const confirmSubmit = () => {
    const answeredCount = Object.values(selectedAnswers).filter(value =>
      value !== undefined && value !== "" && (!Array.isArray(value) || value.length > 0)
    ).length;

    const unanswered =
      questions.length - answeredCount;

    if (unanswered > 0) {
      const confirmResult = window.confirm(
        `You have ${unanswered} unanswered question${
          unanswered > 1 ? "s" : ""
        }. Do you still want to submit?`
      );

      if (!confirmResult) {
        return;
      }
    }

    handleSubmitQuiz();
  };

  //////////////////////////////////////////////////////
  // LOADING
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
            Starting quiz...
          </p>
        </div>
      </div>
    );
  }

  //////////////////////////////////////////////////////
  // NO QUESTIONS
  //////////////////////////////////////////////////////

  if (!quiz || questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10 text-center max-w-lg w-full">
          <h2 className="text-2xl font-bold text-slate-800">
            No Questions Available
          </h2>

          <p className="text-slate-500 mt-2">
            This quiz does not have any questions yet.
          </p>

          <button
            type="button"
            onClick={() => navigate("/student")}
            className="mt-6 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  //////////////////////////////////////////////////////
  // QUESTION OPTIONS
  //////////////////////////////////////////////////////

  const options = Array.isArray(
    currentQuestion?.options
  )
    ? currentQuestion.options
    : [];

  const selectedOption = selectedAnswers[currentQuestion.id];
  const currentType = currentQuestion?.questionType || "SINGLE_CHOICE";
  let matchingAnswer = {};
  try { matchingAnswer = typeof selectedOption === "string" ? JSON.parse(selectedOption || "{}") : (selectedOption || {}); } catch { matchingAnswer = {}; }

  const progress =
    ((currentIndex + 1) / questions.length) * 100;

  //////////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////////

  return (
    <div className="min-h-screen bg-slate-100">

      {/* HEADER */}

      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-6 py-4">

          <div className="flex items-center justify-between gap-4">

            <div className="min-w-0">
              <h1 className="text-lg md:text-xl font-bold text-slate-800 truncate">
                {quiz.title}
              </h1>

              <p className="text-xs text-slate-500 mt-1">
                Question {currentIndex + 1} of{" "}
                {questions.length}
              </p>
            </div>

            {/* TIMER */}

            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold ${
                timeLeft <= 60
                  ? "bg-red-100 text-red-600"
                  : "bg-indigo-100 text-indigo-700"
              }`}
            >
              <Clock size={18} />

              {formatTime(timeLeft)}
            </div>

          </div>

          {/* PROGRESS */}

          <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

        </div>
      </header>

      {/* MAIN */}

      <main className="max-w-5xl mx-auto px-6 py-8">

        {/* QUIZ INFO */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6">

          <div className="flex flex-wrap items-center gap-3">

            <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold">
              {quiz.difficulty || "EASY"}
            </span>

            <span className="text-sm text-slate-500">
              {quiz.totalMarks || 0} Total Marks
            </span>

            <span className="text-sm text-slate-500">
              {quiz.duration || 0} Minutes
            </span>

          </div>

        </div>

        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-600 mr-2">Questions:</span>
            {questions.map((item,index) => {
              const questionId = item.question.id;
              const value = selectedAnswers[questionId];
              const answered = value !== undefined && value !== "" && (!Array.isArray(value) || value.length > 0);
              return <button key={questionId} type="button" onClick={()=>setCurrentIndex(index)}
                className={`w-9 h-9 rounded-lg text-sm font-semibold ${index===currentIndex ? "bg-indigo-600 text-white" : answered ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{index+1}</button>;
            })}
          </div>
          <p className="text-xs text-slate-500 mt-3">Green: answered · Grey: unanswered · Indigo: current</p>
        </section>

        {/* QUESTION CARD */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

          <div className="p-6 md:p-8">

            {/* QUESTION NUMBER */}

            <div className="flex items-center justify-between gap-4 mb-6">

              <span className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-sm font-semibold">
                <CheckCircle2 size={17} />
                Question {currentIndex + 1}
              </span>

              <span className="text-sm font-medium text-slate-500">
                {currentQuestion.marks || 1} Mark
                {Number(currentQuestion.marks || 1) !== 1
                  ? "s"
                  : ""}
              </span>

            </div>

            {/* QUESTION TEXT */}

            <h2 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
              {currentQuestion.questionText}
            </h2>

            {/* ANSWER INPUTS */}
            {["FILL_BLANK","CODE_BASED"].includes(currentType) ? (
              <div className="mt-8">
                {currentQuestion.imageUrl && <img src={currentQuestion.imageUrl} alt="Question reference" className="max-h-64 rounded-xl mb-4"/>}
                <label className="block font-semibold text-slate-700 mb-2">Your Answer</label>
                {currentType === "CODE_BASED" ? (
                  <textarea rows={7} value={selectedOption || ""} onChange={e=>setSelectedAnswers(previous=>({...previous,[currentQuestion.id]:e.target.value}))} onBlur={e=>handleTextAnswer(e.target.value)} className="w-full rounded-xl border p-4 font-mono" placeholder="Write your code or output..."/>
                ) : (
                  <input value={selectedOption || ""} onChange={e=>setSelectedAnswers(previous=>({...previous,[currentQuestion.id]:e.target.value}))} onBlur={e=>handleTextAnswer(e.target.value)} className="w-full rounded-xl border p-4" placeholder="Type your answer..."/>
                )}
              </div>
            ) : currentType === "MATCHING" ? (
              <div className="mt-8 space-y-4">
                {(currentQuestion.matchItems?.left || []).map(left => (
                  <label key={left} className="grid sm:grid-cols-2 gap-3 items-center rounded-xl border p-4">
                    <span className="font-semibold text-slate-700">{left}</span>
                    <select value={matchingAnswer[left] || ""} onChange={e=>{
                      const next = { ...matchingAnswer, [left]: e.target.value };
                      handleTextAnswer(JSON.stringify(next));
                    }} className="border rounded-xl p-3">
                      <option value="">Choose a match</option>
                      {(currentQuestion.matchItems?.right || []).map(right=><option key={right} value={right}>{right}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            ) : (
              <div className="mt-8 space-y-4">
                {options.map((option, index) => {
                  const optionLetter = String.fromCharCode(65 + index);
                  const isMultiple = currentType === "MULTIPLE_CHOICE";
                  const isSelected = isMultiple
                    ? Array.isArray(selectedOption) && selectedOption.includes(Number(option.id))
                    : Number(selectedOption) === Number(option.id);
                  return (
                    <button key={option.id} type="button" disabled={saving}
                      onClick={() => isMultiple ? handleToggleMultiple(option.id) : handleSelectAnswer(option.id)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${isSelected ? "border-indigo-600 bg-indigo-50" : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"}`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center font-bold ${isSelected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}>{optionLetter}</div>
                        {option.imageUrl && <img src={option.imageUrl} alt="" className="w-20 h-16 object-cover rounded-lg"/>}
                        <span className="font-medium text-slate-700">{option.optionText}</span>
                        {isMultiple && <span className="ml-auto text-xs text-slate-500">Select all that apply</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

          </div>

        </div>

        {/* QUESTION NAVIGATOR */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mt-6">

          <p className="text-sm font-semibold text-slate-700 mb-4">
            Questions
          </p>

          <div className="flex flex-wrap gap-2">

            {questions.map((item, index) => {

              const questionId =
                item.question?.id;

              const answerValue = selectedAnswers[questionId];
              const answered = answerValue !== undefined && answerValue !== "" && (!Array.isArray(answerValue) || answerValue.length > 0);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setCurrentIndex(index)
                  }
                  className={`w-10 h-10 rounded-xl text-sm font-semibold transition ${
                    index === currentIndex
                      ? "bg-indigo-600 text-white"
                      : answered
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}

          </div>

        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6">
          <button type="button" onClick={handlePrevious} disabled={currentIndex===0}
            className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-300 disabled:opacity-40 flex items-center justify-center gap-2">
            <ChevronLeft size={18}/> Previous
          </button>
          <p className="text-sm text-slate-500">Answered {Object.values(selectedAnswers).filter(value=>value!=="" && (!Array.isArray(value)||value.length>0)).length} of {questions.length}</p>
          {currentIndex < questions.length-1 ? (
            <button type="button" onClick={handleNext} disabled={saving}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-indigo-600 text-white flex items-center justify-center gap-2">
              Next <ChevronRight size={18}/>
            </button>
          ) : (
            <button type="button" onClick={confirmSubmit} disabled={submitting || saving}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 text-white flex items-center justify-center gap-2 disabled:opacity-50">
              <Send size={18}/> {submitting ? "Submitting..." : "Submit Quiz"}
            </button>
          )}
        </div>

        {/* BACK */}

        <button
          type="button"
          onClick={() => navigate("/student")}
          className="mt-6 flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-medium"
        >
          <ArrowLeft size={17} />
          Exit Quiz
        </button>

      </main>

    </div>
  );
};

export default QuizAttempt;