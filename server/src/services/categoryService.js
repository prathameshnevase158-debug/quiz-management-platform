import prisma from "../config/prisma.js";

//////////////////////////////////////////////////////
// Get All Categories
//////////////////////////////////////////////////////

export const getAllCategoriesService = async () => {
  return await prisma.category.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { quizzes: true, questions: true } } },
  });
};

//////////////////////////////////////////////////////
// Get Category By Id
//////////////////////////////////////////////////////

export const getCategoryByIdService = async (id) => {
  return await prisma.category.findUnique({
    where: { id },
    include: {
      quizzes: { select: { id: true, title: true, status: true, difficulty: true, duration: true } },
      _count: { select: { quizzes: true, questions: true } }
    }
  });
};

//////////////////////////////////////////////////////
// Create Category
//////////////////////////////////////////////////////

export const createCategoryService = async (data) => {
  return await prisma.category.create({
    data,
  });
};

//////////////////////////////////////////////////////
// Update Category
//////////////////////////////////////////////////////

export const updateCategoryService = async (id, data) => {
  return await prisma.category.update({
    where: {
      id,
    },
    data,
  });
};

//////////////////////////////////////////////////////
// Delete Category
//////////////////////////////////////////////////////

export const deleteCategoryService = async id => {
  const category = await prisma.category.findUnique({
    where: { id }, include: { _count: { select: { quizzes: true, questions: true } } }
  });
  if (!category) throw new Error("Category not found");
  if (category._count.quizzes || category._count.questions) {
    throw new Error("Cannot delete a category while quizzes or questions are assigned to it. Reassign them first.");
  }
  return prisma.category.delete({ where: { id } });
};