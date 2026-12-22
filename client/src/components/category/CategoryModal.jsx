import { useEffect, useState } from "react";
import { X, FolderKanban } from "lucide-react";
import toast from "react-hot-toast";

const CategoryModal = ({
  open,
  onClose,
  onSubmit,
  editData,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editData) {
      setName(editData.name || "");
      setDescription(editData.description || "");
    } else {
      setName("");
      setDescription("");
    }
  }, [editData, open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      return toast.error("Category Name is required");
    }

    try {
      setLoading(true);

      await onSubmit({
        name,
        description,
      });

      if (!editData) {
        setName("");
        setDescription("");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">

      <div className="w-full max-w-xl rounded-3xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b p-6">

          <div className="flex items-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100">

              <FolderKanban className="text-indigo-600" />

            </div>

            <div>

              <h2 className="text-2xl font-bold">
                {editData ? "Edit Category" : "Create Category"}
              </h2>

              <p className="text-sm text-gray-500">
                Manage Quiz Categories
              </p>

            </div>

          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 hover:bg-gray-100"
          >
            <X />
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 p-6"
        >

          <div>

            <label className="mb-2 block font-semibold">
              Category Name
            </label>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Programming"
              className="w-full rounded-xl border p-3 outline-none focus:border-indigo-500"
            />

          </div>

          <div>

            <label className="mb-2 block font-semibold">
              Description
            </label>

            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write category description..."
              className="w-full rounded-xl border p-3 outline-none resize-none focus:border-indigo-500"
            />

          </div>

          <div className="flex justify-end gap-3">

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border px-6 py-3"
            >
              Cancel
            </button>

            <button
              disabled={loading}
              className="rounded-xl bg-indigo-600 px-8 py-3 text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading
                ? "Please Wait..."
                : editData
                ? "Update Category"
                : "Create Category"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
};

export default CategoryModal;