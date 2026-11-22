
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

const router = express.Router();

// Display all partner organizations
router.get("/organizations", getOrganizations);

// Display an individual organization
router.get("/organization/:id", getOrganizationDetails);

// Display the create organization form
router.get("/new-organization", showNewOrganizationForm);

// Validate and process new organizations
router.post(
  "/new-organization",
  organizationValidation,
  validateOrganization,
  processNewOrganizationForm
);

// Display the edit organization form
router.get("/edit-organization/:id", showEditOrganizationForm);

// Validate and process organization updates
router.post(
  "/edit-organization/:id",
  organizationValidation,
  validateOrganization,
  processEditOrganizationForm
);

export default router;
