import { body, validationResult } from "express-validator";

/**
 * Validation rules for user registration.
 */
export const registrationValidation = [
    body("name")
        .isString()
        .withMessage("Name must be valid text.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Full name is required.")
        .bail()
        .isLength({ min: 2, max: 100 })
        .withMessage("Name must be between 2 and 100 characters."),

    body("email")
        .isString()
        .withMessage("Email must be valid text.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Email address is required.")
        .bail()
        .isEmail()
        .withMessage("Please enter a valid email address.")
        .bail()
        .isLength({ max: 100 })
        .withMessage("Email must not exceed 100 characters.")
        .bail()
        .customSanitizer((email) => email.toLowerCase()),

    body("password")
        .isString()
        .withMessage("Password must be valid text.")
        .bail()
        .notEmpty()
        .withMessage("Password is required.")
        .bail()
        .isLength({ min: 8 })
        .withMessage("Password must contain at least 8 characters.")
        .bail()
        .custom((password) => {
            if (Buffer.byteLength(password, "utf8") > 72) {
                throw new Error(
                    "Password must not exceed 72 bytes."
                );
            }

            return true;
        })
];

/**
 * Checks registration validation results.
 */
export const validateRegistration = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach((error) => {
            req.flash("error", error.msg);
        });

        return res.redirect("/register");
    }

    return next();
};

/**
 * Validation rules for user login.
 */
export const loginValidation = [
    body("email")
        .isString()
        .withMessage("Email must be valid text.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Email address is required.")
        .bail()
        .isEmail()
        .withMessage("Please enter a valid email address.")
        .bail()
        .isLength({ max: 100 })
        .withMessage("Email must not exceed 100 characters.")
        .bail()
        .customSanitizer((email) => email.toLowerCase()),

    body("password")
        .isString()
        .withMessage("Password must be valid text.")
        .bail()
        .notEmpty()
        .withMessage("Password is required.")
        .bail()
        .custom((password) => {
            if (Buffer.byteLength(password, "utf8") > 72) {
                throw new Error(
                    "Password must not exceed 72 bytes."
                );
            }

            return true;
        })
];

/**
 * Checks login validation results.
 */
export const validateLogin = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach((error) => {
            req.flash("error", error.msg);
        });

        return res.redirect("/login");
    }

    return next();
};