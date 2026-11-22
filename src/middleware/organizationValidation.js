
import { body, validationResult } from "express-validator";

export const organizationValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Organization name is required.")
    .bail()
    .isLength({ min: 3, max: 150 })
    .withMessage(
      "Organization name must be between 3 and 150 characters."
    ),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Organization description is required.")
    .bail()
    .isLength({ min: 10 })
    .withMessage(
      "Organization description must contain at least 10 characters."
    ),

  body("contactEmail")
    .trim()
    .notEmpty()
    .withMessage("Contact email is required.")
    .bail()
    .isEmail()
    .withMessage("Enter a valid contact email address.")
    .bail()
    .isLength({ max: 255 })
    .withMessage("Contact email must not exceed 255 characters."),

  body("logoFilename")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 255 })
    .withMessage("Logo filename must not exceed 255 characters.")
    .bail()
    .matches(/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/i)
    .withMessage(
      "Logo filename must be a PNG, JPG, JPEG, or WebP image."
    ),
];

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
