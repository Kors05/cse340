import { body, validationResult } from "express-validator";

export const categoryValidation = [
  body("name")
    .isString()
    .withMessage("Category name must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Category name is required.")
    .bail()
    .isLength({ min: 3, max: 100 })
    .withMessage(
      "Category name must be between 3 and 100 characters."
    ),
];

export const validateCategory = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  const messages = errors.array().map((error) => error.msg);

  messages.forEach((message) => {
    req.flash("error", message);
  });

  const isEditing = req.path.startsWith("/edit-category/");

  if (isEditing) {
    return res.redirect(`/edit-category/${req.params.id}`);
  }

  return res.redirect("/new-category");
};