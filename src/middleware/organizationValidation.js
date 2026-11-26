import { body, validationResult } from "express-validator";

import {
  getAvailableOrganizationLogos,
} from "../utils/organizationLogos.js";

// Server-side validation for organization forms
export const organizationValidation = [
  // Validate organization name
  body("name")
    .isString()
    .withMessage("Organization name must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Organization name is required.")
    .bail()
    .isLength({ min: 3, max: 150 })
    .withMessage(
      "Organization name must be between 3 and 150 characters."
    ),

  // Validate organization description
  body("description")
    .isString()
    .withMessage("Organization description must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Organization description is required.")
    .bail()
    .isLength({ min: 10 })
    .withMessage(
      "Organization description must contain at least 10 characters."
    ),

  // Validate contact email
  body("contactEmail")
    .isString()
    .withMessage("Contact email must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Contact email is required.")
    .bail()
    .isEmail()
    .withMessage("Enter a valid contact email address.")
    .bail()
    .isLength({ max: 255 })
    .withMessage(
      "Contact email must not exceed 255 characters."
    ),

  // Validate organization logo
  body("logoFilename")
    .optional()
    .isString()
    .withMessage("Logo filename must be text.")
    .bail()
    .trim()
    .if((value) => value !== "")
    .isLength({ max: 255 })
    .withMessage(
      "Logo filename must not exceed 255 characters."
    )
    .bail()
    .matches(/^[a-zA-Z0-9_-]+-logo\.(png|jpg|jpeg|webp)$/i)
    .withMessage(
      "Select a valid organization logo image."
    )
    .bail()
    .custom((filename) => {
      const availableLogos = getAvailableOrganizationLogos();

      if (!availableLogos.includes(filename)) {
        throw new Error(
          "The selected organization logo does not exist."
        );
      }

      return true;
    }),
];

// Handle organization validation errors
export const validateOrganization = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  const messages = errors.array().map((error) => error.msg);

  messages.forEach((message) => {
    req.flash("error", message);
  });

  const isEditing = req.path.startsWith("/edit-organization/");

  if (isEditing) {
    return res.redirect(`/edit-organization/${req.params.id}`);
  }

  return res.redirect("/new-organization");
};