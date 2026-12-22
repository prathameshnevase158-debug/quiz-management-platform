import { validationResult } from "express-validator";

import {
  getAllCategoriesService,
  getCategoryByIdService,
  createCategoryService,
  updateCategoryService,
  deleteCategoryService,
} from "../services/categoryService.js";

//////////////////////////////////////////////////////
// Get All Categories
//////////////////////////////////////////////////////

export const getAllCategories = async (req, res) => {
  try {
    const categories = await getAllCategoriesService();

    res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

//////////////////////////////////////////////////////
// Get Category By Id
//////////////////////////////////////////////////////

export const getCategoryById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const category = await getCategoryByIdService(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

//////////////////////////////////////////////////////
// Create Category
//////////////////////////////////////////////////////

export const createCategory = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { name, description } = req.body;

    const category = await createCategoryService({
      name,
      description,
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    console.error(error);

    if (error.code === "P2002") {
      return res.status(400).json({
        success: false,
        message: "Category already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

//////////////////////////////////////////////////////
// Update Category
//////////////////////////////////////////////////////

export const updateCategory = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const id = Number(req.params.id);

    const category = await updateCategoryService(id, req.body);

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

//////////////////////////////////////////////////////
// Delete Category
//////////////////////////////////////////////////////

export const deleteCategory = async (req, res) => {
  try {
    const id = Number(req.params.id);

    await deleteCategoryService(id);

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error(error);
    const status = /not found/i.test(error.message) ? 404 : /cannot delete/i.test(error.message) ? 409 : 500;
    res.status(status).json({ success: false, message: error.message || "Server Error" });
  }
};