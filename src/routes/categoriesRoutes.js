import express from "express";

import {
  getCategories,
  getCategoryDetails,
  showNewCategoryForm,
  processNewCategoryForm,
  showEditCategoryForm,
  processEditCategoryForm,
} from "../controllers/categoriesController.js";

import {
  categoryValidation,
  validateCategory,
} from "../middleware/categoryValidation.js";

import {
  requireLogin,
  requireRole,
} from "../controllers/users.js";

const router = express.Router();

// Display all service project categories (public).
router.get("/categories", getCategories);

// Display an individual category and its projects (public).
router.get("/category/:id", getCategoryDetails);

// Display the create category form (admin only).
router.get(
  "/new-category",
  requireLogin,
  requireRole("admin"),
  showNewCategoryForm
);

// Validate and process new categories (admin only).
router.post(
  "/new-category",
  requireLogin,
  requireRole("admin"),
  categoryValidation,
  validateCategory,
  processNewCategoryForm
);

// Display the edit category form (admin only).
router.get(
  "/edit-category/:id",
  requireLogin,
  requireRole("admin"),
  showEditCategoryForm
);

// Validate and process category updates (admin only).
router.post(
  "/edit-category/:id",
  requireLogin,
  requireRole("admin"),
  categoryValidation,
  validateCategory,
  processEditCategoryForm
);

export default router;