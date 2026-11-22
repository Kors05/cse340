
import express from "express";

import {
  getCategories,
  getCategoryDetails,
  showNewCategoryForm,
  processNewCategoryForm,
  showEditCategoryForm,
  processEditCategoryForm,
} from "../controllers/categoriesController.js";

const router = express.Router();

import {
  categoryValidation,
  validateCategory,
} from "../middleware/categoryValidation.js";

// Display all service project categories
router.get("/categories", getCategories);

// Display an individual category and its projects
router.get("/category/:id", getCategoryDetails);

// Display the create category form
router.get("/new-category", showNewCategoryForm);

// Process the create category form
router.post(
  "/new-category",
  categoryValidation,
  validateCategory,
  processNewCategoryForm
);


// Display the edit category form
router.get("/edit-category/:id", showEditCategoryForm);

// Process the edit category form
router.post(
  "/edit-category/:id",
  categoryValidation,
  validateCategory,
  processEditCategoryForm
);


export default router;
