import express from "express";

import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";

import {
  createCategoryValidation,
  updateCategoryValidation,
} from "../validations/categoryValidation.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

//////////////////////////////////////////////////////
// Get All Categories
//////////////////////////////////////////////////////

router.get("/", protect, getAllCategories);

//////////////////////////////////////////////////////
// Get Category By Id
//////////////////////////////////////////////////////

router.get("/:id", protect, authorize("ADMIN"), getCategoryById);

//////////////////////////////////////////////////////
// Create Category (Admin)
//////////////////////////////////////////////////////

router.post(
  "/",
  protect,
  authorize("ADMIN"),
  createCategoryValidation,
  createCategory
);

//////////////////////////////////////////////////////
// Update Category (Admin)
//////////////////////////////////////////////////////

router.put(
  "/:id",
  protect,
  authorize("ADMIN"),
  updateCategoryValidation,
  updateCategory
);

//////////////////////////////////////////////////////
// Delete Category (Admin)
//////////////////////////////////////////////////////

router.delete(
  "/:id",
  protect,
  authorize("ADMIN"),
  deleteCategory
);

export default router;