import XLSX from "xlsx";
import prisma from "../config/prisma.js";

const cell = (row, ...keys) => {
  for (const key of keys) {
    const found = row[key] ?? row[key.toLowerCase()] ?? row[key.toUpperCase()];
    if (found !== undefined && found !== null && String(found).trim() !== "") return String(found).trim();
  }
  return "";
};

export const importQuestions = async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    if (!req.file) return res.status(400).json({ success: false, message: "Upload a CSV or Excel file" });
    const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
    if (!quiz) return res.status(404).json({ success: false, message: "Quiz not found" });
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: "" });
    if (!rows.length) return res.status(400).json({ success: false, message: "The uploaded file has no question rows" });
    if (rows.length > 500) return res.status(400).json({ success: false, message: "Maximum 500 questions can be imported at once" });
    const created = await prisma.$transaction(async tx => {
      const results = [];
      let orderNo = await tx.quizQuestion.count({ where: { quizId } });
      for (let index = 0; index < rows.length; index++) {
        const row = rows[index];
        const questionText = cell(row, "questionText", "question", "Question");
        const type = (cell(row, "questionType", "type") || "SINGLE_CHOICE").toUpperCase();
        const categoryId = Number(cell(row, "categoryId") || quiz.categoryId);
        const marks = Number(cell(row, "marks") || 1);
        const difficulty = (cell(row, "difficulty") || "EASY").toUpperCase();
        const supportedTypes = ["SINGLE_CHOICE","MULTIPLE_CHOICE","TRUE_FALSE","FILL_BLANK","MATCHING","IMAGE_BASED","CODE_BASED"];
        if (!supportedTypes.includes(type)) throw new Error(`Row ${index + 2}: unsupported questionType ${type}`);
        if (!questionText || !Number.isInteger(categoryId) || !Number.isInteger(marks) || marks <= 0) throw new Error(`Row ${index + 2}: questionText, valid categoryId and positive integer marks are required`);
        if (!["EASY","MEDIUM","HARD"].includes(difficulty)) throw new Error(`Row ${index + 2}: difficulty must be EASY, MEDIUM or HARD`);
        const category = await tx.category.findUnique({ where: { id: categoryId } });
        if (!category) throw new Error(`Row ${index + 2}: categoryId ${categoryId} does not exist`);
        const rawOptions = ["A","B","C","D","E","F"].map(letter => ({
          optionText: cell(row, `option${letter}`, `Option ${letter}`, `option_${letter.toLowerCase()}`),
          isCorrect: false
        })).filter(option => option.optionText);
        const correctRaw = cell(row, "correctAnswer", "correct", "answer");
        let matchPairs = null, matchItems = null;
        if (type === "MATCHING") {
          try {
            matchPairs = JSON.parse(cell(row, "matchPairs"));
            matchItems = JSON.parse(cell(row, "matchItems"));
            if (!matchPairs || !matchItems?.left?.length || !matchItems?.right?.length) throw new Error("Missing matching pairs");
          } catch { throw new Error(`Row ${index + 2}: MATCHING rows need valid matchPairs and matchItems JSON columns`); }
        }
        let correctTokens = correctRaw.split(/[;,|]/).map(v => v.trim()).filter(Boolean);
        if (["FILL_BLANK","CODE_BASED"].includes(type) && !cell(row, "correctAnswerText", "expectedAnswer", "correctAnswer")) {
          throw new Error(`Row ${index + 2}: expected answer is required for ${type}`);
        }
        if (["SINGLE_CHOICE","MULTIPLE_CHOICE","TRUE_FALSE","IMAGE_BASED"].includes(type)) {
          if (rawOptions.length < 2) throw new Error(`Row ${index + 2}: at least two options are required`);
          rawOptions.forEach((option, i) => {
            const letter = String.fromCharCode(65+i);
            option.isCorrect = correctTokens.some(token => token.toUpperCase() === letter || token.toLowerCase() === option.optionText.toLowerCase());
            option.imageUrl = cell(row, `image${letter}`, `optionImage${letter}`) || null;
          });
          if (!rawOptions.some(o=>o.isCorrect)) throw new Error(`Row ${index + 2}: correctAnswer must match option letter A-F or exact option text`);
          if (type !== "MULTIPLE_CHOICE" && rawOptions.filter(o=>o.isCorrect).length !== 1) throw new Error(`Row ${index + 2}: ${type} needs exactly one correct option`);
        }
        const question = await tx.question.create({
          data: {
            questionText, questionType: type, difficulty, marks,
            explanation: cell(row, "explanation"),
            correctAnswer: cell(row, "correctAnswerText", "expectedAnswer") || (["FILL_BLANK","CODE_BASED"].includes(type) ? correctRaw : null),
            imageUrl: cell(row, "imageUrl") || null,
            matchPairs, matchItems,
            categoryId, createdBy: req.user.id,
            options: { create: rawOptions }
          }
        });
        await tx.quizQuestion.create({ data: { quizId, questionId: question.id, orderNo: ++orderNo } });
        results.push({ id: question.id, questionText });
      }
      return results;
    });
    return res.status(201).json({ success: true, message: `${created.length} questions imported successfully`, importedCount: created.length, questions: created });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || "Question import failed" });
  }
};
