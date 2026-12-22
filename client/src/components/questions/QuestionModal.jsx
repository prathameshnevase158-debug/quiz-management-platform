import { useEffect, useState } from "react";
import {
  X,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
} from "lucide-react";
import toast from "react-hot-toast";

const QuestionModal = ({
  open,
  onClose,
  onSubmit,
  categories = [],
  editData = null,
}) => {
  const getInitialForm = () => ({
    questionText: "",
    categoryId: "",
    difficulty: "EASY",
    questionType: "SINGLE_CHOICE",
    marks: 1,
    explanation: "",
    correctAnswer: "",
    imageUrl: "",
    matchPairsText: '{"left":[],"right":[],"answers":{}}',
    options: [
      {
        optionText: "",
        isCorrect: true,
        imageUrl: "",
        matchKey: "",
      },
      {
        optionText: "",
        isCorrect: false,
        imageUrl: "",
        matchKey: "",
      },
    ],
  });

  const [form, setForm] = useState(getInitialForm());
  const [saving, setSaving] = useState(false);

  //////////////////////////////////////////////////////
  // Load Form
  //////////////////////////////////////////////////////

  useEffect(() => {
    if (!open) return;

    if (editData) {
      setForm({
        questionText: editData.questionText || "",
        categoryId:
          editData.categoryId ||
          editData.category?.id ||
          "",

        difficulty:
          editData.difficulty || "EASY",

        questionType:
          editData.questionType || "SINGLE_CHOICE",

        marks: editData.marks || 1,
        explanation: editData.explanation || "",
        correctAnswer: editData.correctAnswer || "",
        imageUrl: editData.imageUrl || "",
        matchPairsText: JSON.stringify({
          left: editData.matchItems?.left || [],
          right: editData.matchItems?.right || [],
          answers: editData.matchPairs || {}
        }, null, 2),

        options:
          editData.options?.length > 0
            ? editData.options.map((option) => ({
                optionText: option.optionText || "",
                isCorrect: Boolean(option.isCorrect),
                imageUrl: option.imageUrl || "",
                matchKey: option.matchKey || "",
              }))
            : getInitialForm().options,
      });
    } else {
      setForm(getInitialForm());
    }
  }, [open, editData]);

  //////////////////////////////////////////////////////
  // Basic Input Change
  //////////////////////////////////////////////////////

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => {
      if (name === "questionType" && value === "TRUE_FALSE") {
        return { ...prev, questionType: value, options: [{ optionText: "True", isCorrect: true }, { optionText: "False", isCorrect: false }] };
      }
      return { ...prev, [name]: value };
    });

    //////////////////////////////////////////////////////
    // When switching to SINGLE_CHOICE
    // Keep only one correct answer
    //////////////////////////////////////////////////////

    if (
      name === "questionType" &&
      ["SINGLE_CHOICE","TRUE_FALSE","IMAGE_BASED"].includes(value)
    ) {
      setForm((prev) => {
        let foundCorrect = false;

        const options = prev.options.map((option) => {
          if (option.isCorrect && !foundCorrect) {
            foundCorrect = true;

            return {
              ...option,
              isCorrect: true,
            };
          }

          return {
            ...option,
            isCorrect: false,
          };
        });

        // If no correct option exists,
        // make first option correct

        if (!foundCorrect && options.length > 0) {
          options[0].isCorrect = true;
        }

        return {
          ...prev,
          questionType: value,
          options,
        };
      });
    }
  };

  //////////////////////////////////////////////////////
  // Option Text Change
  //////////////////////////////////////////////////////

  const handleOptionChange = (index, value) => {
    setForm((prev) => {
      const options = [...prev.options];

      options[index] = {
        ...options[index],
        optionText: value,
      };

      return {
        ...prev,
        options,
      };
    });
  };

  const handleOptionImageChange = (index, value) => {
    setForm(previous => ({
      ...previous,
      options: previous.options.map((option, i) => i === index ? { ...option, imageUrl: value } : option)
    }));
  };

  //////////////////////////////////////////////////////
  // Correct Option
  //////////////////////////////////////////////////////

  const handleCorrectOption = (index) => {
    setForm((prev) => {
      let options;

      if (["SINGLE_CHOICE","TRUE_FALSE","IMAGE_BASED"].includes(prev.questionType)) {
        options = prev.options.map((option, i) => ({
          ...option,
          isCorrect: i === index,
        }));
      } else {
        options = prev.options.map((option, i) => ({
          ...option,
          isCorrect:
            i === index
              ? !option.isCorrect
              : option.isCorrect,
        }));
      }

      return {
        ...prev,
        options,
      };
    });
  };

  //////////////////////////////////////////////////////
  // Add Option
  //////////////////////////////////////////////////////

  const addOption = () => {
    if (form.options.length >= 8) {
      toast.error("Maximum 8 options allowed");
      return;
    }

    setForm((prev) => ({
      ...prev,

      options: [
        ...prev.options,
        {
          optionText: "",
          isCorrect: false,
        },
      ],
    }));
  };

  //////////////////////////////////////////////////////
  // Delete Option
  //////////////////////////////////////////////////////

  const deleteOption = (index) => {
    if (form.options.length <= 2) {
      toast.error("At least 2 options are required");
      return;
    }

    setForm((prev) => {
      const deletedOption = prev.options[index];

      let options = prev.options.filter(
        (_, i) => i !== index
      );

      // If deleted option was correct
      // and no correct option remains,
      // make first option correct

      if (
        deletedOption.isCorrect &&
        !options.some((option) => option.isCorrect)
      ) {
        options[0].isCorrect = true;
      }

      // SINGLE_CHOICE safety
      if (["SINGLE_CHOICE","TRUE_FALSE","IMAGE_BASED"].includes(prev.questionType)) {
        let foundCorrect = false;

        options = options.map((option) => {
          if (option.isCorrect && !foundCorrect) {
            foundCorrect = true;

            return {
              ...option,
              isCorrect: true,
            };
          }

          return {
            ...option,
            isCorrect: false,
          };
        });

        if (!foundCorrect) {
          options[0].isCorrect = true;
        }
      }

      return {
        ...prev,
        options,
      };
    });
  };

  //////////////////////////////////////////////////////
  // Submit
  //////////////////////////////////////////////////////

  const handleSubmit = async (e) => {
    e.preventDefault();

    //////////////////////////////////////////////////////
    // Question Validation
    //////////////////////////////////////////////////////

    if (!form.questionText.trim()) {
      toast.error("Please enter the question");
      return;
    }

    if (form.questionText.trim().length < 5) {
      toast.error(
        "Question must be at least 5 characters"
      );
      return;
    }

    //////////////////////////////////////////////////////
    // Category Validation
    //////////////////////////////////////////////////////

    if (!form.categoryId) {
      toast.error("Please select a category");
      return;
    }

    //////////////////////////////////////////////////////
    // Marks Validation
    //////////////////////////////////////////////////////

    if (!form.marks || Number(form.marks) <= 0) {
      toast.error("Marks must be greater than 0");
      return;
    }

    //////////////////////////////////////////////////////
    // Options Count
    //////////////////////////////////////////////////////

    const choiceTypes = ["SINGLE_CHOICE","MULTIPLE_CHOICE","TRUE_FALSE","IMAGE_BASED"];
    if (choiceTypes.includes(form.questionType) && (form.options.length < 2 || form.options.length > 8)) {
      toast.error("Provide between 2 and 8 answer options");
      return;
    }
    if (["FILL_BLANK","CODE_BASED"].includes(form.questionType) && !form.correctAnswer.trim()) {
      toast.error("Enter the expected correct answer");
      return;
    }
    if (form.questionType === "MATCHING") {
      try { JSON.parse(form.matchPairsText); } catch { toast.error("Matching pairs must be valid JSON"); return; }
    }

    //////////////////////////////////////////////////////
    // Empty Option
    //////////////////////////////////////////////////////

    const emptyOption = choiceTypes.includes(form.questionType) && form.options.some(
      (option) => !option.optionText || !option.optionText.trim()
    );

    if (emptyOption) {
      toast.error("Please fill all options");
      return;
    }

    //////////////////////////////////////////////////////
    // Correct Answer
    //////////////////////////////////////////////////////

    const correctOptions = form.options.filter(option => option.isCorrect);
    if (choiceTypes.includes(form.questionType) && correctOptions.length === 0) {
      toast.error(
        "Please select at least one correct answer"
      );
      return;
    }

    //////////////////////////////////////////////////////
    // SINGLE CHOICE
    //////////////////////////////////////////////////////

    if (
      ["SINGLE_CHOICE","TRUE_FALSE","IMAGE_BASED"].includes(form.questionType) &&
      correctOptions.length !== 1
    ) {
      toast.error(
        "Single Choice question must have exactly one correct answer"
      );
      return;
    }

    //////////////////////////////////////////////////////
    // MULTIPLE CHOICE
    //////////////////////////////////////////////////////

    if (
      form.questionType === "MULTIPLE_CHOICE" &&
      correctOptions.length < 1
    ) {
      toast.error(
        "Select at least one correct answer"
      );
      return;
    }

    //////////////////////////////////////////////////////
    // Submit
    //////////////////////////////////////////////////////

    try {
      setSaving(true);

  const payload = {
  questionText: form.questionText.trim(),

  categoryId: Number(form.categoryId),

  difficulty: form.difficulty,

  questionType: form.questionType,
  marks: Number(form.marks),
  explanation: form.explanation?.trim() || "",
  correctAnswer: form.correctAnswer?.trim() || "",
  imageUrl: form.imageUrl?.trim() || "",
  matchPairs: form.questionType === "MATCHING" ? JSON.parse(form.matchPairsText).answers : null,
  matchItems: form.questionType === "MATCHING" ? { left: JSON.parse(form.matchPairsText).left || [], right: JSON.parse(form.matchPairsText).right || [] } : null,
  options: ["SINGLE_CHOICE","MULTIPLE_CHOICE","TRUE_FALSE","IMAGE_BASED"].includes(form.questionType) ? form.options.map((option) => ({
    optionText: option.optionText.trim(),
    isCorrect: Boolean(option.isCorrect),
    imageUrl: option.imageUrl || null,
    matchKey: option.matchKey || null,
  })) : [],
};

      console.log(
        "QUESTION PAYLOAD:",
        payload
      );

      await onSubmit(payload);

    } catch (error) {
      console.error(
        "QUESTION SUBMIT ERROR:",
        error
      );
    } finally {
      setSaving(false);
    }
  };

  //////////////////////////////////////////////////////
  // Option Label
  //////////////////////////////////////////////////////

  const getOptionLabel = (index) => {
    return String.fromCharCode(65 + index);
  };

  //////////////////////////////////////////////////////
  // Modal
  //////////////////////////////////////////////////////

  if (!open) return null;

  //////////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////////

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 md:p-6">

      <div className="w-full max-w-5xl max-h-[92vh] overflow-hidden rounded-3xl bg-white shadow-2xl">

        {/* Header */}

        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5 md:px-8">

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800">
              {editData
                ? "Edit Question"
                : "Add New Question"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Create and manage questions in your question bank
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            <X size={22} />
          </button>

        </div>

        {/* Form */}

        <form
          onSubmit={handleSubmit}
          className="max-h-[calc(92vh-145px)] overflow-y-auto"
        >

          <div className="space-y-7 p-6 md:p-8">

            {/* Question */}

            <section>

              <div className="mb-3">
                <h3 className="text-base font-semibold text-slate-800">
                  Question
                </h3>

                <p className="text-sm text-slate-500">
                  Enter the question you want students to answer.
                </p>
              </div>

              <textarea
                name="questionText"
                value={form.questionText}
                onChange={handleChange}
                rows={4}
                placeholder="Enter your question here..."
                className="w-full resize-none rounded-2xl border border-slate-300 bg-slate-50 px-4 py-4 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />

            </section>

            {/* Details */}

            <section>

              <div className="mb-4">
                <h3 className="text-base font-semibold text-slate-800">
                  Question Details
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* Category */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Category
                  </label>

                  <select
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >

                    <option value="">
                      Select Category
                    </option>

                    {categories.map(
                      (category) => (
                        <option
                          key={category.id}
                          value={category.id}
                        >
                          {category.name}
                        </option>
                      )
                    )}

                  </select>

                </div>

                {/* Difficulty */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Difficulty
                  </label>

                  <select
                    name="difficulty"
                    value={form.difficulty}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    <option value="EASY">
                      Easy
                    </option>

                    <option value="MEDIUM">
                      Medium
                    </option>

                    <option value="HARD">
                      Hard
                    </option>
                  </select>
                </div>

                {/* Type */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Question Type
                  </label>

                  <select
                    name="questionType"
                    value={form.questionType}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >

                    <option value="SINGLE_CHOICE">
                      Single Choice
                    </option>

                    <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                    <option value="TRUE_FALSE">True / False</option>
                    <option value="FILL_BLANK">Fill in the Blank</option>
                    <option value="MATCHING">Match the Following</option>
                    <option value="IMAGE_BASED">Image Based</option>
                    <option value="CODE_BASED">Code Based</option>

                  </select>
                </div>

                {/* Marks */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Marks
                  </label>

                  <input
                    type="number"
                    name="marks"
                    min="1"
                    value={form.marks}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </div>

              </div>

            </section>

            {["FILL_BLANK","CODE_BASED"].includes(form.questionType) && (
              <section>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Expected Answer</label>
                <textarea name="correctAnswer" value={form.correctAnswer} onChange={handleChange} rows={3} className="w-full rounded-xl border p-3" placeholder="Enter the exact expected answer"/>
                {form.questionType === "CODE_BASED" && <p className="text-xs text-slate-500 mt-2">Comparison ignores letter case and repeated whitespace. For strict code validation, include the exact expected output.</p>}
              </section>
            )}

            {form.questionType === "MATCHING" && (
              <section>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Matching Answer Map (JSON)</label>
                <textarea name="matchPairsText" value={form.matchPairsText} onChange={handleChange} rows={5} className="w-full rounded-xl border p-3 font-mono text-sm" placeholder={'{"left":["HTML"],"right":["Markup"],"answers":{"HTML":"Markup"}}'}/>
                <p className="text-xs text-slate-500 mt-2">Example: {"{\"left\":[\"HTML\",\"CSS\"],\"right\":[\"Markup\",\"Styles\"],\"answers\":{\"HTML\":\"Markup\",\"CSS\":\"Styles\"}}"}</p>
              </section>
            )}

            {(form.questionType === "IMAGE_BASED" || form.questionType === "CODE_BASED") && (
              <section>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Question Image URL (optional)</label>
                <input name="imageUrl" type="url" value={form.imageUrl} onChange={handleChange} className="w-full rounded-xl border p-3" placeholder="https://..."/>
              </section>
            )}

            {/* Options */}

            {["SINGLE_CHOICE","MULTIPLE_CHOICE","TRUE_FALSE","IMAGE_BASED"].includes(form.questionType) && <section>

              <div className="mb-4 flex items-center justify-between">

                <div>
                  <h3 className="text-base font-semibold text-slate-800">
                    Answer Options
                  </h3>

                  <p className="text-sm text-slate-500">
                    {form.questionType ===
                    "SINGLE_CHOICE"
                      ? "Select one correct answer."
                      : "Select one or more correct answers."}
                  </p>
                </div>

                {form.questionType !== "TRUE_FALSE" && <button
                  type="button"
                  onClick={addOption}
                  disabled={form.options.length >= 8}
                  className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={17} />
                  Add Option
                </button>}

              </div>

              <div className="space-y-3">

                {form.options.map(
                  (option, index) => (

                    <div
                      key={index}
                      className={`flex items-center gap-3 rounded-2xl border p-3 transition ${
                        option.isCorrect
                          ? "border-emerald-300 bg-emerald-50"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >

                      {/* Letter */}

                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold ${
                          option.isCorrect
                            ? "bg-emerald-500 text-white"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {getOptionLabel(index)}
                      </div>

                      {/* Input */}

                      <input
                        type="text"
                        value={
                          option.optionText
                        }
                        onChange={(e) =>
                          handleOptionChange(
                            index,
                            e.target.value
                          )
                        }
                        placeholder={`Enter option ${getOptionLabel(
                          index
                        )}...`}
                        className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                      />

                      {form.questionType === "IMAGE_BASED" && (
                        <input type="url" value={option.imageUrl || ""} onChange={e=>handleOptionImageChange(index,e.target.value)} placeholder="Option image URL" className="w-40 shrink-0 rounded-lg border p-2 text-xs"/>
                      )}

                      {/* Correct */}

                      <button
                        type="button"
                        onClick={() =>
                          handleCorrectOption(
                            index
                          )
                        }
                        title={
                          option.isCorrect
                            ? "Correct answer"
                            : "Mark as correct"
                        }
                        className={`shrink-0 ${
                          option.isCorrect
                            ? "text-emerald-500"
                            : "text-slate-300 hover:text-indigo-500"
                        }`}
                      >
                        {option.isCorrect ? (
                          <CheckCircle2
                            size={25}
                          />
                        ) : (
                          <Circle
                            size={25}
                          />
                        )}
                      </button>

                      {/* Delete */}

                      <button
                        type="button"
                        onClick={() =>
                          deleteOption(index)
                        }
                        disabled={form.options.length <= 2 || form.questionType === "TRUE_FALSE"}
                        className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Trash2 size={18} />
                      </button>

                    </div>
                  )
                )}

              </div>

            </section>}

            {/* Explanation */}

            <section>

              <div className="mb-3">
                <h3 className="text-base font-semibold text-slate-800">
                  Explanation
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    Optional
                  </span>
                </h3>
              </div>

              <textarea
                name="explanation"
                value={form.explanation}
                onChange={handleChange}
                rows={3}
                placeholder="Explain why the selected answer is correct..."
                className="w-full resize-none rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />

            </section>

          </div>

          {/* Footer */}

          <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4 md:px-8">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-300 px-5 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-6 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editData
                ? "Update Question"
                : "Save Question"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
};

export default QuestionModal;