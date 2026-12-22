import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  FolderKanban,
  Loader2,
  Pencil,
  Trash2, Eye, X,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getCategories, getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/categoryService";

import CategoryModal from "../../components/category/CategoryModal";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [openModal, setOpenModal] = useState(false);
  const [editCategory, setEditCategory] = useState(null);
  const [viewCategory, setViewCategory] = useState(null);
  const navigate = useNavigate();

  //////////////////////////////////////////////////////
  // Load Categories
  //////////////////////////////////////////////////////

  const loadCategories = async () => {
    try {
      setLoading(true);

      const response = await getCategories();

      setCategories(response.categories || []);
      setFilteredCategories(response.categories || []);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  //////////////////////////////////////////////////////
  // Create / Update
  //////////////////////////////////////////////////////

  const handleSaveCategory = async (data) => {
    try {
      if (editCategory) {
        await updateCategory(editCategory.id, data);

        toast.success("Category Updated Successfully");
      } else {
        await createCategory(data);

        toast.success("Category Created Successfully");
      }

      setOpenModal(false);
      setEditCategory(null);

      loadCategories();
    } catch (error) {
      console.log(error);

      toast.error(
        error.response?.data?.message ||
          "Operation Failed"
      );
    }
  };

  const handleViewCategory = async category => {
    try {
      const response = await getCategoryById(category.id);
      setViewCategory(response.category);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load category quizzes");
    }
  };

  //////////////////////////////////////////////////////
  // Delete
  //////////////////////////////////////////////////////

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmDelete) return;

    try {
      await deleteCategory(id);

      toast.success("Category Deleted Successfully");

      loadCategories();
    } catch (error) {
      console.log(error);

      toast.error(error.response?.data?.message || "Delete Failed");
    }
  };

  //////////////////////////////////////////////////////

  useEffect(() => {
    loadCategories();
  }, []);

  //////////////////////////////////////////////////////

  useEffect(() => {
    const data = categories.filter((item) =>
      item.name.toLowerCase().includes(search.toLowerCase())
    );

    setFilteredCategories(data);
  }, [search, categories]);

return (
  <>
    <div className="space-y-8">

      {/* Header */}

      <div className="flex justify-between items-center">

        <div>

          <h1 className="text-3xl font-bold">
            Categories
          </h1>

          <p className="text-slate-500 mt-2">
            Manage Quiz Categories
          </p>

        </div>

        <button
          onClick={() => {
            setEditCategory(null);
            setOpenModal(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 transition text-white px-6 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus size={18} />
          Add Category
        </button>

      </div>

      {/* Search */}

      <div className="bg-white rounded-2xl shadow p-5">

        <div className="relative">

          <Search
            size={18}
            className="absolute left-4 top-4 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search Category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-xl pl-12 py-3 outline-none focus:border-indigo-600"
          />

        </div>

      </div>

      {/* Table */}

      <div className="bg-white rounded-2xl shadow overflow-hidden">

        {loading ? (

          <div className="flex justify-center py-20">

            <Loader2
              size={35}
              className="animate-spin text-indigo-600"
            />

          </div>

        ) : (

          <table className="w-full">

            <thead className="bg-slate-100">

              <tr>

                <th className="p-5 text-left">ID</th>
                <th className="p-5 text-left">Name</th>
                <th className="p-5 text-left">Description</th>
                <th className="p-5 text-left">Created</th>
                <th className="p-5 text-left">Quizzes</th>
                <th className="p-5 text-center">Actions</th>

              </tr>

            </thead>

            <tbody>

              {filteredCategories.length === 0 ? (

                <tr>

                  <td
                    colSpan={6}
                    className="py-20"
                  >

                    <div className="flex flex-col items-center">

                      <FolderKanban
                        size={60}
                        className="text-gray-300"
                      />

                      <h2 className="mt-4 text-xl font-semibold">
                        No Categories Found
                      </h2>

                    </div>

                  </td>

                </tr>

              ) : (

                filteredCategories.map((category) => (

                  <tr
                    key={category.id}
                    className="border-t hover:bg-slate-50 transition"
                  >

                    <td className="p-5">
                      #{category.id}
                    </td>

                    <td className="p-5 font-semibold">
                      {category.name}
                    </td>

                    <td className="p-5">
                      {category.description}
                    </td>

                    <td className="p-5">
                      {new Date(category.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-5">{category._count?.quizzes ?? 0}</td>

                    <td className="p-5">

                      <div className="flex justify-center gap-3">
                        <button onClick={() => handleViewCategory(category)} title="View quizzes under this category" className="w-10 h-10 rounded-xl bg-emerald-100 hover:bg-emerald-200 transition flex items-center justify-center">
                          <Eye size={18} className="text-emerald-700"/>
                        </button>

                        <button
                          onClick={() => {
                            setEditCategory(category);
                            setOpenModal(true);
                          }}
                          className="w-10 h-10 rounded-xl bg-blue-100 hover:bg-blue-200 transition flex items-center justify-center"
                        >
                          <Pencil
                            size={18}
                            className="text-blue-700"
                          />
                        </button>

                        <button
                          onClick={() =>
                            handleDelete(category.id)
                          }
                          className="w-10 h-10 rounded-xl bg-red-100 hover:bg-red-200 transition flex items-center justify-center"
                        >
                          <Trash2
                            size={18}
                            className="text-red-700"
                          />
                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        )}

      </div>

    </div>

    {viewCategory && (
      <div className="fixed inset-0 z-50 bg-black/50 p-4 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-5">
            <div><h2 className="text-2xl font-bold">{viewCategory.name}</h2><p className="text-sm text-slate-500">Quizzes assigned to this category</p></div>
            <button onClick={()=>setViewCategory(null)}><X/></button>
          </div>
          {viewCategory.quizzes?.length ? <div className="space-y-3">{viewCategory.quizzes.map(quiz=><div key={quiz.id} className="border rounded-xl p-4 flex items-center justify-between gap-3"><div><p className="font-semibold">{quiz.title}</p><p className="text-xs text-slate-500">{quiz.difficulty} · {quiz.duration} min · {quiz.status}</p></div><button onClick={()=>navigate(`/dashboard/quizzes/${quiz.id}`)} className="text-indigo-600 text-sm font-semibold">Open Quiz</button></div>)}</div> : <p className="text-slate-500 py-10 text-center">No quizzes assigned to this category yet.</p>}
        </div>
      </div>
    )}

    <CategoryModal
      open={openModal}
      onClose={() => {
        setOpenModal(false);
        setEditCategory(null);
      }}
      onSubmit={handleSaveCategory}
      editData={editCategory}
    />

  </>
);
};

export default Categories;
