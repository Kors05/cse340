import { body, validationResult } from "express-validator";

import {
  getOrganizationById,
} from "../models/organizations.js";

// Server-side validation for project forms
export const projectValidation = [
  // Validate project name
  body("name")
    .isString()
    .withMessage("Project name must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Project name is required.")
    .bail()
    .isLength({ min: 3, max: 150 })
    .withMessage(
      "Project name must be between 3 and 150 characters."
    ),

  // Validate project description
  body("description")
    .isString()
    .withMessage("Project description must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Project description is required.")
    .bail()
    .isLength({ min: 10 })
    .withMessage(
      "Project description must contain at least 10 characters."
    ),

  // Validate project location
  body("location")
    .isString()
    .withMessage("Project location must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Project location is required.")
    .bail()
    .isLength({ min: 3, max: 255 })
    .withMessage(
      "Project location must be between 3 and 255 characters."
    ),

  // Validate optional project date
  body("date")
    .optional()
    .isString()
    .withMessage("Project date must be text.")
    .bail()
    .trim()
    .if((value) => value !== "")
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Project date must use YYYY-MM-DD format.")
    .bail()
    .isISO8601({ strict: true })
    .withMessage("Enter a valid project date."),

  // Validate partner organization
  body("organizationId")
    .isString()
    .withMessage("Please select a valid partner organization.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Please select a partner organization.")
    .bail()
    .isInt({ min: 1, max: 2147483647 })
    .withMessage("Please select a valid partner organization.")
    .bail()
    .custom(async (organizationId) => {
      const organization = await getOrganizationById(
        organizationId
      );

      if (!organization) {
        throw new Error(
          "The selected partner organization does not exist."
        );
      }

      return true;
    }),
];

// Handle project validation errors
export const validateProject = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  const messages = errors.array().map((error) => error.msg);

  messages.forEach((message) => {
    req.flash("error", message);
  });

  const isEditing = req.path.startsWith("/edit-project/");

  if (isEditing) {
    return res.redirect(`/edit-project/${req.params.id}`);
  }

  return res.redirect("/new-project");
};