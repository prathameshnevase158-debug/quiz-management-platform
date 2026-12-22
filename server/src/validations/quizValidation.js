import { body } from "express-validator";

export const createQuizValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Quiz title is required"),

  body("description")
    .optional(),

  body("instructions")
    .optional(),

  body("categoryId")
    .isInt()
    .withMessage("Valid category is required"),

  body("difficulty")
    .isIn(["EASY", "MEDIUM", "HARD"])
    .withMessage("Invalid difficulty"),

  body("duration")
    .isInt({ min: 1 })
    .withMessage("Duration must be greater than 0"),

  body("totalMarks")
    .isInt({ min: 1 })
    .withMessage("Total marks must be greater than 0"),

  body("passingPercentage").optional().isFloat({ min: 1, max: 100 }).withMessage("Passing percentage must be between 1 and 100"),
  body("passingMarks").optional().isInt({ min: 0 }).withMessage("Passing marks cannot be negative"),
  body("maxAttempts").optional().isInt({ min: 0 }),
  body("negativeMarks").optional().isFloat({ min: 0 }),
  body("randomizeQuestions").optional().isBoolean(),
  body("randomizeOptions").optional().isBoolean(),
  body("negativeMarking").optional().isBoolean(),
  body("startsAt").optional({ nullable: true }).isISO8601(),
  body("endsAt").optional({ nullable: true }).isISO8601(),
  body("thumbnailUrl").optional({ nullable: true }).isURL({ require_protocol: true }),
];

export const updateQuizValidation = [
  body("title").optional().trim().isLength({ min: 3 }),
  body("categoryId").optional().isInt({ min: 1 }),
  body("difficulty").optional().isIn(["EASY","MEDIUM","HARD"]),
  body("duration").optional().isInt({ min: 1 }),
  body("totalMarks").optional().isInt({ min: 1 }),
  body("passingPercentage").optional().isFloat({ min: 1, max: 100 }),
  body("maxAttempts").optional().isInt({ min: 0 }),
  body("negativeMarks").optional().isFloat({ min: 0 }),
  body("randomizeQuestions").optional().isBoolean(),
  body("randomizeOptions").optional().isBoolean(),
  body("negativeMarking").optional().isBoolean(),
  body("startsAt").optional({ nullable: true }).isISO8601(),
  body("endsAt").optional({ nullable: true }).isISO8601(),
  body("thumbnailUrl").optional({ nullable: true }).isURL({ require_protocol: true }),
];
