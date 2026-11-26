import express from "express";

import {
  getProjects,
  getProjectDetails,
  showNewProjectForm,
  processNewProjectForm,
  showEditProjectForm,
  processEditProjectForm,
  showAssignCategoriesForm,
  processAssignCategories,
} from "../controllers/projectsController.js";

import {
  projectValidation,
  validateProject,
} from "../middleware/projectValidation.js";

import {
  categoryAssignmentValidation,
  validateCategoryAssignment,
} from "../middleware/categoryAssignmentValidation.js";

const router = express.Router();

// Display the next five upcoming service projects
router.get("/projects", getProjects);

// Display an individual service project
router.get("/project/:id", getProjectDetails);

// Display the create project form
router.get("/new-project", showNewProjectForm);

// Validate and create a new project
router.post(
  "/new-project",
  projectValidation,
  validateProject,
  processNewProjectForm
);

// Display the edit project form
router.get("/edit-project/:id", showEditProjectForm);

// Validate and update an existing project
router.post(
  "/edit-project/:id",
  projectValidation,
  validateProject,
  processEditProjectForm
);

// Display the category assignment form
router.get(
  "/assign-categories/:projectId",
  showAssignCategoriesForm
);

// Validate and process category assignments
router.post(
  "/assign-categories/:projectId",
  categoryAssignmentValidation,
  validateCategoryAssignment,
  processAssignCategories
);

export default router;