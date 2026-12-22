import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Plus,
  Search,
  BookOpen,
  Loader2,
  Pencil,
  Trash2,
  Eye,
  Upload,
  RotateCcw,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getQuizzes,
  createQuiz,
  updateQuiz,
  publishQuiz,
  unpublishQuiz,
  deleteQuiz,
} from "../../services/quizService";

import QuizModal from "../../components/quiz/QuizModal";

const Quizzes = () => {
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [filteredQuizzes, setFilteredQuizzes] = useState([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [openModal, setOpenModal] = useState(false);
  const [editQuiz, setEditQuiz] = useState(null);

  const [actionLoading, setActionLoading] = useState(null);

  //////////////////////////////////////////////////////
  // Load Quizzes
  //////////////////////////////////////////////////////

  const loadQuizzes = async () => {
    try {
      setLoading(true);

      const response = await getQuizzes();

      console.log("QUIZZES RESPONSE:", response);

      const quizList = response?.quizzes || [];

      setQuizzes(quizList);
      setFilteredQuizzes(quizList);
    } catch (error) {
      console.error("QUIZ LOAD ERROR:", error);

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
    loadQuizzes();
  }, []);

  //////////////////////////////////////////////////////
  // Search
  //////////////////////////////////////////////////////

  useEffect(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) {
      setFilteredQuizzes(quizzes);
      return;
    }

    const data = quizzes.filter((quiz) =>
      quiz?.title
        ?.toLowerCase()
        .includes(searchValue)
    );

    setFilteredQuizzes(data);
  }, [search, quizzes]);

  //////////////////////////////////////////////////////
  // Save Quiz
  //////////////////////////////////////////////////////

  const handleSaveQuiz = async (data) => {
    try {
      if (editQuiz) {
        await updateQuiz(editQuiz.id, data);

        toast.success(
          "Quiz Updated Successfully"
        );
      } else {
        await createQuiz(data);

        toast.success(
          "Quiz Created Successfully"
        );
      }

      setOpenModal(false);
      setEditQuiz(null);

      await loadQuizzes();
    } catch (error) {
      console.error(
        "QUIZ SAVE ERROR:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Operation Failed"
      );
    }
  };

  //////////////////////////////////////////////////////
  // Publish Quiz
  //////////////////////////////////////////////////////

  const handlePublish = async (id) => {
    const confirmPublish = window.confirm(
      "Are you sure you want to publish this quiz?"
    );

    if (!confirmPublish) {
      return;
    }

    try {
      setActionLoading(id);

      await publishQuiz(id);

      toast.success(
        "Quiz Published Successfully"
      );

      await loadQuizzes();
    } catch (error) {
      console.error(
        "PUBLISH QUIZ ERROR:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to publish quiz"
      );
    } finally {
      setActionLoading(null);
    }
  };

  //////////////////////////////////////////////////////
  // Unpublish Quiz
  //////////////////////////////////////////////////////

  const handleUnpublish = async (id) => {
    const confirmUnpublish = window.confirm(
      "Are you sure you want to unpublish this quiz?"
    );

    if (!confirmUnpublish) {
      return;
    }

    try {
      setActionLoading(id);

      await unpublishQuiz(id);

      toast.success(
        "Quiz unpublished successfully"
      );

      await loadQuizzes();
    } catch (error) {
      console.error(
        "UNPUBLISH QUIZ ERROR:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to unpublish quiz"
      );
    } finally {
      setActionLoading(null);
    }
  };

  //////////////////////////////////////////////////////
  // Delete Quiz
  //////////////////////////////////////////////////////

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this quiz?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setActionLoading(id);

      await deleteQuiz(id);

      toast.success(
        "Quiz Deleted Successfully"
      );

      await loadQuizzes();
    } catch (error) {
      console.error(
        "QUIZ DELETE ERROR:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Delete Failed"
      );
    } finally {
      setActionLoading(null);
    }
  };

  //////////////////////////////////////////////////////
  // View Quiz
  //////////////////////////////////////////////////////

  const handleViewQuiz = (quiz) => {
    console.log("OPEN QUIZ:", quiz.id);
    console.log("QUIZ DATA:", quiz);

    navigate(
      `/dashboard/quizzes/${quiz.id}`
    );
  };

  //////////////////////////////////////////////////////
  // Create Quiz
  //////////////////////////////////////////////////////

  const handleCreateQuiz = () => {
    setEditQuiz(null);
    setOpenModal(true);
  };

  //////////////////////////////////////////////////////
  // Edit Quiz
  //////////////////////////////////////////////////////

  const handleEditQuiz = (quiz) => {
    setEditQuiz(quiz);
    setOpenModal(true);
  };

  //////////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////////

  return (
    <>
      <div className="space-y-8">

        {/* HEADER */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Quizzes
            </h1>

            <p className="text-slate-500 mt-2">
              Manage Quiz Library
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreateQuiz}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition font-semibold"
          >
            <Plus size={18} />
            Create Quiz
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
              placeholder="Search Quiz..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="w-full border border-slate-200 rounded-xl pl-12 pr-4 py-3 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />

          </div>

        </div>

        {/* QUIZ TABLE */}

        <div className="bg-white rounded-2xl shadow overflow-hidden">

          {loading ? (

            <div className="flex justify-center py-20">

              <Loader2
                size={35}
                className="animate-spin text-indigo-600"
              />

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[1100px]">

                <thead className="bg-slate-100">

                  <tr>

                    <th className="p-5 text-left">
                      Title
                    </th>

                    <th className="p-5 text-left">
                      Category
                    </th>

                    <th className="p-5 text-left">
                      Difficulty
                    </th>

                    <th className="p-5 text-left">
                      Duration
                    </th>

                    <th className="p-5 text-left">
                      Marks
                    </th>

                    <th className="p-5 text-left">
                      Status
                    </th>

                    <th className="p-5 text-center">
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {filteredQuizzes.length === 0 ? (

                    <tr>

                      <td
                        colSpan={7}
                        className="py-20"
                      >

                        <div className="flex flex-col items-center">

                          <BookOpen
                            size={55}
                            className="text-gray-300"
                          />

                          <h2 className="mt-4 text-xl font-semibold text-slate-700">
                            No Quizzes Found
                          </h2>

                          <p className="text-slate-500 mt-2">
                            Create your first quiz.
                          </p>

                        </div>

                      </td>

                    </tr>

                  ) : (

                    filteredQuizzes.map(
                      (quiz) => {

                        const isPublished =
                          quiz.status ===
                          "PUBLISHED";

                        const isActionLoading =
                          actionLoading ===
                          quiz.id;

                        return (

                          <tr
                            key={quiz.id}
                            className="border-t border-slate-200 hover:bg-slate-50 transition"
                          >

                            {/* TITLE */}

                            <td className="p-5">

                              <div className="font-semibold text-slate-800">
                                {quiz.title}
                              </div>

                            </td>

                            {/* CATEGORY */}

                            <td className="p-5">

                              <span className="text-slate-600">
                                {quiz.category?.name ||
                                  "-"}
                              </span>

                            </td>

                            {/* DIFFICULTY */}

                            <td className="p-5">

                              <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-sm font-medium">
                                {quiz.difficulty ||
                                  "-"}
                              </span>

                            </td>

                            {/* DURATION */}

                            <td className="p-5 text-slate-600">
                              {quiz.duration || 0} Min
                            </td>

                            {/* MARKS */}

                            <td className="p-5 text-slate-600">
                              {quiz.totalMarks || 0}
                            </td>

                            {/* STATUS */}

                            <td className="p-5">

                              <span
                                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                  isPublished
                                    ? "bg-green-100 text-green-700"
                                    : "bg-yellow-100 text-yellow-700"
                                }`}
                              >
                                {isPublished
                                  ? "PUBLISHED"
                                  : "DRAFT"}
                              </span>

                            </td>

                            {/* ACTIONS */}

                            <td className="p-5">

                              <div className="flex justify-center gap-2">

                                {/* VIEW */}

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleViewQuiz(
                                      quiz
                                    )
                                  }
                                  title="View Quiz"
                                  className="w-10 h-10 rounded-xl bg-indigo-100 hover:bg-indigo-200 flex items-center justify-center transition"
                                >
                                  <Eye
                                    size={18}
                                    className="text-indigo-700"
                                  />
                                </button>

                                {/* EDIT */}

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleEditQuiz(
                                      quiz
                                    )
                                  }
                                  title="Edit Quiz"
                                  className="w-10 h-10 rounded-xl bg-blue-100 hover:bg-blue-200 flex items-center justify-center transition"
                                >
                                  <Pencil
                                    size={18}
                                    className="text-blue-700"
                                  />
                                </button>

                                {/* PUBLISH / UNPUBLISH */}

                                {isPublished ? (

                                  <button
                                    type="button"
                                    disabled={
                                      isActionLoading
                                    }
                                    onClick={() =>
                                      handleUnpublish(
                                        quiz.id
                                      )
                                    }
                                    title="Move to Draft"
                                    className="w-10 h-10 rounded-xl bg-orange-100 hover:bg-orange-200 disabled:opacity-50 flex items-center justify-center transition"
                                  >

                                    {isActionLoading ? (

                                      <Loader2
                                        size={18}
                                        className="animate-spin text-orange-700"
                                      />

                                    ) : (

                                      <RotateCcw
                                        size={18}
                                        className="text-orange-700"
                                      />

                                    )}

                                  </button>

                                ) : (

                                  <button
                                    type="button"
                                    disabled={
                                      isActionLoading
                                    }
                                    onClick={() =>
                                      handlePublish(
                                        quiz.id
                                      )
                                    }
                                    title="Publish Quiz"
                                    className="w-10 h-10 rounded-xl bg-green-100 hover:bg-green-200 disabled:opacity-50 flex items-center justify-center transition"
                                  >

                                    {isActionLoading ? (

                                      <Loader2
                                        size={18}
                                        className="animate-spin text-green-700"
                                      />

                                    ) : (

                                      <Upload
                                        size={18}
                                        className="text-green-700"
                                      />

                                    )}

                                  </button>

                                )}

                                {/* DELETE */}

                                <button
                                  type="button"
                                  disabled={
                                    isActionLoading
                                  }
                                  onClick={() =>
                                    handleDelete(
                                      quiz.id
                                    )
                                  }
                                  title="Delete Quiz"
                                  className="w-10 h-10 rounded-xl bg-red-100 hover:bg-red-200 disabled:opacity-50 flex items-center justify-center transition"
                                >

                                  <Trash2
                                    size={18}
                                    className="text-red-700"
                                  />

                                </button>

                              </div>

                            </td>

                          </tr>

                        );
                      }
                    )

                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

      {/* QUIZ MODAL */}

      <QuizModal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setEditQuiz(null);
        }}
        onSubmit={handleSaveQuiz}
        editData={editQuiz}
      />

    </>
  );
};

export default Quizzes;