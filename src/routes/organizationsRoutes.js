import express from "express";

import {
  getOrganizations,
  getOrganizationDetails,
  showNewOrganizationForm,
  processNewOrganizationForm,
  showEditOrganizationForm,
  processEditOrganizationForm,
} from "../controllers/organizationsController.js";

import {
  organizationValidation,
  validateOrganization,
} from "../middleware/organizationValidation.js";

import {
  requireLogin,
  requireRole,
} from "../controllers/users.js";

const router = express.Router();

// Display all partner organizations (public).
router.get("/organizations", getOrganizations);

// Display an individual organization (public).
router.get("/organization/:id", getOrganizationDetails);

// Display the create organization form (admin only).
router.get(
  "/new-organization",
  requireLogin,
  requireRole("admin"),
  showNewOrganizationForm
);

// Validate and process new organizations (admin only).
router.post(
  "/new-organization",
  requireLogin,
  requireRole("admin"),
  organizationValidation,
  validateOrganization,
  processNewOrganizationForm
);

// Display the edit organization form (admin only).
router.get(
  "/edit-organization/:id",
  requireLogin,
  requireRole("admin"),
  showEditOrganizationForm
);

// Validate and process organization updates (admin only).
router.post(
  "/edit-organization/:id",
  requireLogin,
  requireRole("admin"),
  organizationValidation,
  validateOrganization,
  processEditOrganizationForm
);

export default router;