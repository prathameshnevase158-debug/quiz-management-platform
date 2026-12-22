import { useEffect, useState } from "react";
import { X, CalendarClock, Shuffle, MinusCircle } from "lucide-react";
import { getCategories } from "../../services/categoryService";

const initial = {
  title: "", description: "", instructions: "", categoryId: "", difficulty: "EASY",
  duration: "20", totalMarks: "20", passingPercentage: "60", maxAttempts: "0",
  startsAt: "", endsAt: "", thumbnailUrl: "",
  randomizeQuestions: false, randomizeOptions: false, negativeMarking: false, negativeMarks: "0.5"
};

export default function QuizModal({ open, onClose, onSubmit, editData }) {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    getCategories().then(response => setCategories(response.categories || [])).catch(() => setCategories([]));
    if (editData) {
      setFormData({
        ...initial, ...editData,
        categoryId: editData.categoryId || editData.category?.id || "",
        startsAt: editData.startsAt ? new Date(editData.startsAt).toISOString().slice(0,16) : "",
        endsAt: editData.endsAt ? new Date(editData.endsAt).toISOString().slice(0,16) : ""
      });
    } else setFormData(initial);
  }, [open, editData]);

  const handleChange = event => {
    const { name, value, type, checked } = event.target;
    setFormData(previous => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async event => {
    event.preventDefault();
    if (formData.startsAt && formData.endsAt && new Date(formData.startsAt) >= new Date(formData.endsAt)) {
      alert("Quiz end date must be after start date.");
      return;
    }
    if (formData.negativeMarking && Number(formData.negativeMarks) <= 0) {
      alert("Enter a negative mark value greater than zero.");
      return;
    }
    try {
      setSaving(true);
      await onSubmit({
        ...formData,
        duration: Number(formData.duration), totalMarks: Number(formData.totalMarks),
        passingPercentage: Number(formData.passingPercentage), maxAttempts: Number(formData.maxAttempts),
        negativeMarks: Number(formData.negativeMarks),
        startsAt: formData.startsAt ? new Date(formData.startsAt).toISOString() : null,
        endsAt: formData.endsAt ? new Date(formData.endsAt).toISOString() : null
      });
    } finally { setSaving(false); }
  };

  if (!open) return null;
  const toggle = (name, label, description, Icon) => (
    <label className="flex items-start gap-3 rounded-xl border p-3 cursor-pointer">
      <input type="checkbox" name={name} checked={Boolean(formData[name])} onChange={handleChange} className="mt-1"/>
      <span className="flex-1"><span className="flex items-center gap-2 font-semibold text-slate-800">{Icon && <Icon size={16}/>} {label}</span><span className="block text-xs text-slate-500 mt-1">{description}</span></span>
    </label>
  );

  return <div className="fixed inset-0 z-50 bg-black/50 p-4 flex items-center justify-center">
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto">
      <header className="sticky top-0 bg-white border-b p-5 flex items-center justify-between z-10">
        <div><h2 className="text-2xl font-bold">{editData ? "Edit Quiz" : "Create Quiz"}</h2><p className="text-sm text-slate-500">Configure quiz content, schedule and assessment rules.</p></div>
        <button type="button" onClick={onClose}><X/></button>
      </header>
      <div className="p-6 space-y-5">
        <input name="title" required minLength="3" value={formData.title} onChange={handleChange} placeholder="Quiz title" className="w-full border rounded-xl p-3"/>
        <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" rows="2" className="w-full border rounded-xl p-3"/>
        <textarea name="instructions" value={formData.instructions} onChange={handleChange} placeholder="Instructions for students" rows="2" className="w-full border rounded-xl p-3"/>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <select name="categoryId" required value={formData.categoryId} onChange={handleChange} className="border rounded-xl p-3"><option value="">Select category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select name="difficulty" value={formData.difficulty} onChange={handleChange} className="border rounded-xl p-3"><option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option></select>
          <input name="duration" type="number" min="1" required value={formData.duration} onChange={handleChange} placeholder="Duration (minutes)" className="border rounded-xl p-3"/>
          <input name="totalMarks" type="number" min="1" required value={formData.totalMarks} onChange={handleChange} placeholder="Total marks" className="border rounded-xl p-3"/>
          <input name="passingPercentage" type="number" min="1" max="100" required value={formData.passingPercentage} onChange={handleChange} placeholder="Passing percentage" className="border rounded-xl p-3"/>
          <input name="maxAttempts" type="number" min="0" required value={formData.maxAttempts} onChange={handleChange} placeholder="Maximum attempts (0 = unlimited)" className="border rounded-xl p-3"/>
        </div>
        <section className="border rounded-2xl p-4 space-y-3">
          <h3 className="font-bold flex items-center gap-2"><CalendarClock size={18}/> Quiz Scheduling</h3>
          <div className="grid md:grid-cols-2 gap-3">
            <label className="text-sm">Start date/time<input name="startsAt" type="datetime-local" value={formData.startsAt} onChange={handleChange} className="mt-1 w-full border rounded-xl p-3"/></label>
            <label className="text-sm">End date/time<input name="endsAt" type="datetime-local" value={formData.endsAt} onChange={handleChange} className="mt-1 w-full border rounded-xl p-3"/></label>
          </div>
          <input name="thumbnailUrl" type="url" value={formData.thumbnailUrl} onChange={handleChange} placeholder="Optional thumbnail image URL" className="w-full border rounded-xl p-3"/>
        </section>
        <section className="border rounded-2xl p-4 space-y-3">
          <h3 className="font-bold">Assessment Rules</h3>
          {toggle("randomizeQuestions","Randomize question order","Each attempt receives its own question order.",Shuffle)}
          {toggle("randomizeOptions","Randomize answer options","Options are shuffled separately for each attempt.",Shuffle)}
          {toggle("negativeMarking","Enable negative marking","Incorrect answers reduce the score.",MinusCircle)}
          {formData.negativeMarking && <label className="block text-sm">Marks deducted per incorrect answer<input name="negativeMarks" type="number" min="0.01" step="0.01" value={formData.negativeMarks} onChange={handleChange} className="mt-1 w-full border rounded-xl p-3"/></label>}
        </section>
      </div>
      <footer className="sticky bottom-0 bg-white border-t p-5 flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-5 py-3 rounded-xl border">Cancel</button>
        <button disabled={saving} className="px-6 py-3 rounded-xl bg-indigo-600 text-white disabled:opacity-60">{saving ? "Saving..." : editData ? "Update Quiz" : "Create Quiz"}</button>
      </footer>
    </form>
  </div>;
}
