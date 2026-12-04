
import express from "express";

import {
    showUserRegistrationForm,
    processUserRegistrationForm,
    showLoginForm,
    processLoginForm,
    logoutUser,
    requireLogin,
    requireRole,
    showDashboard,
    showUsers
} from "../controllers/users.js";

import {
    registrationValidation,
    validateRegistration,
    loginValidation,
    validateLogin
} from "../middleware/userValidation.js";

const router = express.Router();

// Display the user registration form.
router.get("/register", showUserRegistrationForm);

// Validate and process user registration.
router.post(
    "/register",
    registrationValidation,
    validateRegistration,
    processUserRegistrationForm
);

// Display the user login form.
router.get("/login", showLoginForm);

// Validate and process user login.
router.post(
    "/login",
    loginValidation,
    validateLogin,
    processLoginForm
);

// Display the protected user dashboard.
router.get(
    "/dashboard",
    requireLogin,
    showDashboard
);

// Display all registered users (admin only).
router.get(
    "/users",
    requireLogin,
    requireRole("admin"),
    showUsers
);

// Log out the authenticated user.
router.get("/logout", logoutUser);

export default router;
