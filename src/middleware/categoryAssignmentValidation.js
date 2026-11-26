import { body, param, validationResult } from "express-validator";

// Server-side validation for category assignments
export const categoryAssignmentValidation = [
  // Validate the project ID
  param("projectId")
    .isInt({ min: 1, max: 2147483647 })
    .withMessage("Invalid project ID."),

  // Validate submitted category selections
  body("categoryIds")
    .optional()
    .custom((value) => {
      const categoryIds = Array.isArray(value)
        ? value
        : [value];

      const valid = categoryIds.every(
        (id) =>
          typeof id === "string" &&
          /^[1-9]\d*$/.test(id) &&
          Number(id) <= 2147483647
      );

      if (!valid) {
        throw new Error(
          "One or more selected categories are invalid."
        );
      }

      return true;
    }),
];

// Handle category assignment validation errors
export const validateCategoryAssignment = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  const projectId = req.params.projectId;

  // Reject invalid project IDs
  if (
    !/^[1-9]\d*$/.test(projectId) ||
    Number(projectId) > 2147483647
  ) {
    return res.status(404).render("404", {
      title: "Project Not Found",
    });
  }

  errors.array().forEach((error) => {
    req.flash("error", error.msg);
  });

  return res.redirect(
    `/assign-categories/${projectId}`
  );
};