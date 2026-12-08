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
  volunteerForProject,
  withdrawFromProject,
} from "../controllers/projectsController.js";

import {
  projectValidation,
  validateProject,
} from "../middleware/projectValidation.js";

import {
  categoryAssignmentValidation,
  validateCategoryAssignment,
} from "../middleware/categoryAssignmentValidation.js";

import {
  requireLogin,
  requireRole,
} from "../controllers/users.js";

const router = express.Router();

// Display the next five upcoming service projects (public).
router.get("/projects", getProjects);

// Display an individual service project (public).
router.get("/project/:id", getProjectDetails);

// Sign up to volunteer (logged-in users only).
router.post(
  "/project/:id/volunteer",
  requireLogin,
  volunteerForProject
);

// Withdraw volunteer signup (logged-in users only).
router.post(
  "/project/:id/withdraw",
  requireLogin,
  withdrawFromProject
);

// Display the create project form (admin only).
router.get(
  "/new-project",
  requireLogin,
  requireRole("admin"),
  showNewProjectForm
);

// Validate and create a new project (admin only).
router.post(
  "/new-project",
  requireLogin,
  requireRole("admin"),
  projectValidation,
  validateProject,
  processNewProjectForm
);

// Display the edit project form (admin only).
router.get(
  "/edit-project/:id",
  requireLogin,
  requireRole("admin"),
  showEditProjectForm
);

// Validate and update an existing project (admin only).
router.post(
  "/edit-project/:id",
  requireLogin,
  requireRole("admin"),
  projectValidation,
  validateProject,
  processEditProjectForm
);

// Display the category assignment form (admin only).
router.get(
  "/assign-categories/:projectId",
  requireLogin,
  requireRole("admin"),
  showAssignCategoriesForm
);

// Validate and process category assignments (admin only).
router.post(
  "/assign-categories/:projectId",
  requireLogin,
  requireRole("admin"),
  categoryAssignmentValidation,
  validateCategoryAssignment,
  processAssignCategories
);

export default router;