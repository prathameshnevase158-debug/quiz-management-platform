import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Search,
  Plus,
  ClipboardList,
  Loader2,
  Edit,
  Trash2,
} from "lucide-react";

import toast from "react-hot-toast";

import QuestionModal from "../../components/questions/QuestionModal";

import {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} from "../../services/questionService";

import { getCategories } from "../../services/categoryService";

const Questions = () => {
  const [searchParams] = useSearchParams();

  // /dashboard/questions?quizId=3
  const quizId = searchParams.get("quizId");

  //////////////////////////////////////////////////////
  // States
  //////////////////////////////////////////////////////

  const [questions, setQuestions] = useState([]);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState(null);

  //////////////////////////////////////////////////////
  // Load Questions
  //////////////////////////////////////////////////////

  const loadQuestions = async () => {
    try {
      setLoading(true);

      const response = await getQuestions();

      console.log("QUESTIONS RESPONSE:", response);

      setQuestions(response?.questions || []);
      setFilteredQuestions(response?.questions || []);
    } catch (error) {
      console.error("QUESTION LOAD ERROR:", error);
      console.error(
        "QUESTION LOAD BACKEND ERROR:",
        error?.response?.data
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to load questions"
      );
    } finally {
      setLoading(false);
    }
  };

  //////////////////////////////////////////////////////
  // Load Categories
  //////////////////////////////////////////////////////

  const loadCategories = async () => {
    try {
      const response = await getCategories();

      console.log("CATEGORIES RESPONSE:", response);

      setCategories(response?.categories || []);
    } catch (error) {
      console.error("CATEGORY LOAD ERROR:", error);
      console.error(
        "CATEGORY BACKEND ERROR:",
        error?.response?.data
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to load categories"
      );
    }
  };

  //////////////////////////////////////////////////////
  // Save Question
  //////////////////////////////////////////////////////

  const handleSaveQuestion = async (form) => {
    try {
      const questionData = {
        ...form,
        quizId: quizId ? Number(quizId) : null,
      };

      console.log(
        "========================================"
      );

      console.log(
        "QUESTION DATA SENT TO BACKEND:",
        questionData
      );

      console.log(
        "QUESTION DATA JSON:",
        JSON.stringify(questionData, null, 2)
      );

      console.log(
        "========================================"
      );

      if (editData) {
        await updateQuestion(
          editData.id,
          questionData
        );

        toast.success(
          "Question Updated Successfully"
        );
      } else {
        await createQuestion(questionData);

        toast.success(
          quizId
            ? "Question Added To Quiz Successfully"
            : "Question Created Successfully"
        );
      }

      setOpenModal(false);
      setEditData(null);

      await loadQuestions();
    } catch (error) {
      console.error(
        "========================================"
      );

      console.error(
        "QUESTION SAVE ERROR:",
        error
      );

      console.error(
        "BACKEND ERROR:",
        error?.response?.data
      );

      console.error(
        "BACKEND STATUS:",
        error?.response?.status
      );

      console.error(
        "BACKEND VALIDATION ERRORS:",
        error?.response?.data?.errors
      );

      console.error(
        "========================================"
      );

      const backendMessage =
        error?.response?.data?.message;

      const validationErrors =
        error?.response?.data?.errors;

      if (
        Array.isArray(validationErrors) &&
        validationErrors.length > 0
      ) {
        validationErrors.forEach((item) => {
          console.error(
            "VALIDATION ERROR:",
            item
          );
        });

        toast.error(
          validationErrors
            .map(
              (item) =>
                item.msg || "Validation error"
            )
            .join(", ")
        );

        return;
      }

      toast.error(
        backendMessage ||
          "Something went wrong while saving question"
      );
    }
  };

  //////////////////////////////////////////////////////
  // Delete Question
  //////////////////////////////////////////////////////

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this question?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await deleteQuestion(id);

      toast.success(
        "Question Deleted Successfully"
      );

      await loadQuestions();
    } catch (error) {
      console.error(
        "QUESTION DELETE ERROR:",
        error
      );

      console.error(
        "DELETE BACKEND ERROR:",
        error?.response?.data
      );

      toast.error(
        error?.response?.data?.message ||
          "Delete Failed"
      );
    }
  };

  //////////////////////////////////////////////////////
  // Initial Load
  //////////////////////////////////////////////////////

  useEffect(() => {
    loadQuestions();
    loadCategories();
  }, []);

  //////////////////////////////////////////////////////
  // Search
  //////////////////////////////////////////////////////

  useEffect(() => {
    const searchValue =
      search.toLowerCase().trim();

    if (!searchValue) {
      setFilteredQuestions(questions);
      return;
    }

    const data = questions.filter(
      (item) =>
        item?.questionText
          ?.toLowerCase()
          .includes(searchValue)
    );

    setFilteredQuestions(data);
  }, [questions, search]);

  //////////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////////

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <div className="flex items-center justify-between">

        <div>

          <h1 className="text-3xl font-bold text-slate-800">
            Question Bank
          </h1>

          <p className="text-slate-500 mt-2">
            {quizId
              ? `Add questions to Quiz #${quizId}`
              : "Manage all questions from one place"}
          </p>

        </div>

        <button
          type="button"
          onClick={() => {
            setEditData(null);
            setOpenModal(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 transition text-white px-6 py-3 rounded-xl flex items-center gap-2 font-semibold"
        >
          <Plus size={18} />

          Add Question
        </button>

      </div>

      {/* SEARCH */}

      <div className="bg-white rounded-2xl shadow p-5">

        <div className="relative">

          <Search
            size={18}
            className="absolute left-4 top-4 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search Question..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="w-full border border-slate-200 rounded-xl pl-12 pr-4 py-3 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
          />

        </div>

      </div>

      {/* QUESTIONS TABLE */}

      {loading ? (

        <div className="flex justify-center py-24">

          <Loader2
            size={40}
            className="animate-spin text-indigo-600"
          />

        </div>

      ) : (

        <div className="bg-white rounded-2xl shadow overflow-hidden">

          <div className="overflow-x-auto">

            <table className="w-full min-w-[950px]">

              <thead className="bg-slate-100">

                <tr>

                  <th className="p-4 text-left">
                    ID
                  </th>

                  <th className="p-4 text-left">
                    Question
                  </th>

                  <th className="p-4 text-left">
                    Category
                  </th>

                  <th className="p-4 text-left">
                    Difficulty
                  </th>

                  <th className="p-4 text-left">
                    Marks
                  </th>

                  <th className="p-4 text-left">
                    Type
                  </th>

                  <th className="p-4 text-center">
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody>

                {filteredQuestions.length === 0 ? (

                  <tr>

                    <td
                      colSpan={7}
                      className="py-20"
                    >

                      <div className="flex flex-col items-center">

                        <ClipboardList
                          size={60}
                          className="text-gray-300"
                        />

                        <h2 className="text-2xl font-semibold mt-5 text-slate-700">
                          No Questions Found
                        </h2>

                        <p className="text-gray-500 mt-2">
                          Click on Add Question to create your first question.
                        </p>

                      </div>

                    </td>

                  </tr>

                ) : (

                  filteredQuestions.map(
                    (question) => (

                      <tr
                        key={question.id}
                        className="border-t border-slate-200 hover:bg-slate-50 transition"
                      >

                        {/* ID */}

                        <td className="p-4 font-medium">
                          #{question.id}
                        </td>

                        {/* QUESTION */}

                        <td className="p-4 max-w-lg">

                          <p className="font-semibold line-clamp-2 text-slate-800">
                            {question.questionText}
                          </p>

                        </td>

                        {/* CATEGORY */}

                        <td className="p-4">

                          <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm">
                            {question.category?.name ||
                              "-"}
                          </span>

                        </td>

                        {/* DIFFICULTY */}

                        <td className="p-4">

                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              question.difficulty ===
                              "EASY"
                                ? "bg-green-100 text-green-700"
                                : question.difficulty ===
                                  "MEDIUM"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {question.difficulty}
                          </span>

                        </td>

                        {/* MARKS */}

                        <td className="p-4">
                          {question.marks}
                        </td>

                        {/* TYPE */}

                        <td className="p-4">

                          {question.questionType ===
                          "SINGLE_CHOICE"
                            ? "Single Choice"
                            : "Multiple Choice"}

                        </td>

                        {/* ACTIONS */}

                        <td className="p-4">

                          <div className="flex justify-center gap-3">

                            <button
                              type="button"
                              onClick={() => {
                                setEditData(
                                  question
                                );
                                setOpenModal(true);
                              }}
                              className="w-10 h-10 rounded-xl bg-blue-100 hover:bg-blue-200 flex items-center justify-center transition"
                              title="Edit Question"
                            >
                              <Edit
                                size={18}
                                className="text-blue-700"
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(
                                  question.id
                                )
                              }
                              className="w-10 h-10 rounded-xl bg-red-100 hover:bg-red-200 flex items-center justify-center transition"
                              title="Delete Question"
                            >
                              <Trash2
                                size={18}
                                className="text-red-700"
                              />
                            </button>

                          </div>

                        </td>

                      </tr>

                    )
                  )

                )}

              </tbody>

            </table>

          </div>

        </div>

      )}

      {/* QUESTION MODAL */}

      <QuestionModal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setEditData(null);
        }}
        onSubmit={handleSaveQuestion}
        editData={editData}
        categories={categories}
      />

    </div>
  );
};

export default Questions;