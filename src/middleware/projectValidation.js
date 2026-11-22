
import { body, validationResult } from "express-validator";

export const projectValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Project name is required.")
    .bail()
    .isLength({ min: 3, max: 150 })
    .withMessage("Project name must be between 3 and 150 characters."),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Project description is required.")
    .bail()
    .isLength({ min: 10 })
    .withMessage("Project description must contain at least 10 characters."),

  body("location")
    .trim()
    .notEmpty()
    .withMessage("Project location is required.")
    .bail()
    .isLength({ min: 3, max: 255 })
    .withMessage("Project location must be between 3 and 255 characters."),

  body("date")
    .optional({ values: "falsy" })
    .isISO8601({ strict: true, strictSeparator: false })
    .withMessage("Enter a valid project date."),

  body("organizationId")
    .notEmpty()
    .withMessage("Please select a partner organization.")
    .bail()
    .isInt({ min: 1 })
    .withMessage("Please select a valid partner organization."),
];

// Handle validation errors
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
