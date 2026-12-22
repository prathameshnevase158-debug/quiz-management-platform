import { body } from "express-validator";

const supportedTypes = ["SINGLE_CHOICE","MULTIPLE_CHOICE","TRUE_FALSE","FILL_BLANK","MATCHING","IMAGE_BASED","CODE_BASED"];
const choiceTypes = ["SINGLE_CHOICE","MULTIPLE_CHOICE","TRUE_FALSE","IMAGE_BASED"];

export const createQuestionValidation = [
  body("questionText").trim().notEmpty().isLength({ min: 3 }).withMessage("Question text is required"),
  body("categoryId").isInt({ min: 1 }).withMessage("Valid category is required"),
  body("difficulty").isIn(["EASY","MEDIUM","HARD"]).withMessage("Invalid difficulty"),
  body("questionType").isIn(supportedTypes).withMessage("Invalid question type"),
  body("marks").isInt({ min: 1 }).withMessage("Marks must be greater than 0"),
  body("options").custom((options, { req }) => {
    const type = req.body.questionType;
    if (!choiceTypes.includes(type) && type !== "MATCHING") return true;
    if (type === "MATCHING") return true;
    if (!Array.isArray(options) || options.length < 2 || options.length > 8) throw new Error("Provide between 2 and 8 options");
    if (options.some(option => !String(option.optionText || "").trim())) throw new Error("Every option must have text");
    const correct = options.filter(option => option.isCorrect === true);
    if (!correct.length) throw new Error("At least one correct option is required");
    if (type !== "MULTIPLE_CHOICE" && type !== "MATCHING" && correct.length !== 1) throw new Error("This question type requires exactly one correct option");
    return true;
  }),
  body("matchPairs").custom((value, { req }) => {
    if (req.body.questionType !== "MATCHING") return true;
    if (!value || typeof value !== "object" || Array.isArray(value) || !Object.keys(value).length) throw new Error("Matching answer map is required");
    return true;
  }),
  body("matchItems").custom((value, { req }) => {
    if (req.body.questionType !== "MATCHING") return true;
    if (!value || !Array.isArray(value.left) || !Array.isArray(value.right) || !value.left.length || !value.right.length) throw new Error("Matching left and right items are required");
    return true;
  }),
  body("correctAnswer").custom((value, { req }) => {
    if (["FILL_BLANK","CODE_BASED"].includes(req.body.questionType) && !String(value || "").trim()) throw new Error("Correct answer is required for this question type");
    return true;
  }),
  body("explanation").optional().isString(),
  body("imageUrl").optional({ nullable: true }).isURL({ require_protocol: true }),
];
export const updateQuestionValidation = createQuestionValidation;
