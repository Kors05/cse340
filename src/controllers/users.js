
import bcrypt from "bcrypt";

import {
    createUser,
    authenticateUser,
    getAllUsers
} from "../models/users.js";

import {
    getProjectsByVolunteer
} from "../models/projects.js";

/**
 * Displays the user registration form.
 */
export const showUserRegistrationForm = (req, res) => {
    res.render("register", {
        title: "Register"
    });
};

/**
 * Processes the user registration form.
 * Hashes the password before saving the user.
 */
export const processUserRegistrationForm = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // Normalize registration details.
        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        // Generate a salt and hash the password.
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create the user with the standard user role.
        await createUser(
            normalizedName,
            normalizedEmail,
            passwordHash
        );

        req.flash(
            "success",
            "Registration successful! Please log in."
        );

        return res.redirect("/");

    } catch (error) {
        // Handle duplicate email addresses.
        if (error.code === "23505" &&
            error.constraint === "users_email_key") {
            req.flash(
                "error",
                "An account with this email address already exists."
            );

            return res.redirect("/register");
        }

        return next(error);
    }
};

/**
 * Displays the user login form.
 */
export const showLoginForm = (req, res) => {
    res.render("login", {
        title: "Login"
    });
};

/**
 * Processes the login form and establishes
 * an authenticated user session.
 */
export const processLoginForm = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Authenticate the submitted credentials.
        const user = await authenticateUser(email, password);

        // Reject invalid credentials.
        if (!user) {
            req.flash(
                "error",
                "Invalid email address or password."
            );

            return res.redirect("/login");
        }

        // Regenerate the session to prevent session fixation.
        req.session.regenerate((error) => {
            if (error) {
                return next(error);
            }

            // Store authenticated user information.
            req.session.user = user;

            req.flash(
                "success",
                `Welcome back, ${user.name}!`
            );

            // Save the session before redirecting.
            req.session.save((error) => {
                if (error) {
                    return next(error);
                }

                return res.redirect("/dashboard");
            });
        });

    } catch (error) {
        return next(error);
    }
};

/**
 * Logs out the authenticated user and
 * invalidates the previous session.
 */
export const logoutUser = (req, res, next) => {
    // Regenerate the session to invalidate
    // the previous authenticated session.
    req.session.regenerate((error) => {
        if (error) {
            return next(error);
        }

        // Store the logout confirmation message
        // in the new unauthenticated session.
        req.flash(
            "success",
            "You have been logged out successfully."
        );

        // Save the new session before redirecting.
        req.session.save((error) => {
            if (error) {
                return next(error);
            }

            return res.redirect("/");
        });
    });
};

/**
 * Requires an authenticated user before allowing
 * access to a protected route.
 */
export const requireLogin = (req, res, next) => {
    // Reject unauthenticated visitors.
    if (!req.session.user) {
        req.flash(
            "error",
            "You must be logged in to access that page."
        );

        return res.redirect("/login");
    }

    // Allow authenticated users to continue.
    return next();
};

/**
 * Creates middleware that restricts access
 * to users with the specified role.
 */
export const requireRole = (requiredRole) => {
    return (req, res, next) => {
        // Reject unauthenticated visitors.
        if (!req.session.user) {
            req.flash(
                "error",
                "You must be logged in to access that page."
            );

            return res.redirect("/login");
        }

        // Reject users without the required role.
        if (req.session.user.role_name !== requiredRole) {
            req.flash(
                "error",
                "You do not have permission to access that page."
            );

            return res.redirect("/dashboard");
        }

        // Allow authorized users to continue.
        return next();
    };
};

/**
 * Displays the authenticated user's dashboard.
 */
export const showDashboard = async (req, res, next) => {
    try {
        const user = req.session.user;

        const volunteerProjects = await getProjectsByVolunteer(
            user.user_id
        );

        return res.render("dashboard", {
            title: "Dashboard",
            name: user.name,
            email: user.email,
            role: user.role_name,
            volunteerProjects
        });
    } catch (error) {
        return next(error);
    }
};

/**
 * Displays all registered users and their assigned roles.
 * Access is restricted to administrators through
 * authorization middleware.
 */
export const showUsers = async (req, res, next) => {
    try {
        // Retrieve registered users and their roles.
        const users = await getAllUsers();

        // Render the registered users page.
        return res.render("users", {
            title: "Registered Users",
            users
        });

    } catch (error) {
        return next(error);
    }
};
