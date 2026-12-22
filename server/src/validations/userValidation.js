import { body } from "express-validator";

export const updateUserValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage("Name must be between 3 and 50 characters"),

  body("email")
    .optional()
    .isEmail()
    .withMessage("Valid email is required"),

  body("role")
    .optional()
    .isIn(["ADMIN", "STUDENT"])
    .withMessage("Invalid role"),
];

export const updateProfileValidation = [
  body("name").trim().isLength({ min: 3, max: 50 }).withMessage("Name must be between 3 and 50 characters"),
  body("email").trim().isEmail().withMessage("Valid email is required").normalizeEmail(),
];

export const changePasswordValidation = [
  body("currentPassword").isString().notEmpty().withMessage("Current password is required"),
  body("newPassword").isString().isLength({ min: 8, max: 128 }).withMessage("New password must be at least 8 characters"),
];

export const notificationSettingsValidation = [
  body("emailNotifications").isBoolean().withMessage("emailNotifications must be a boolean").toBoolean(),
  body("quizNotifications").isBoolean().withMessage("quizNotifications must be a boolean").toBoolean(),
];
