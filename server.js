import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { testConnection } from "./src/models/db.js";
import organizationsRoutes from "./src/routes/organizationsRoutes.js";
import categoriesRoutes from "./src/routes/categoriesRoutes.js";
import projectsRoutes from "./src/routes/projectsRoutes.js";
import usersRoutes from "./src/routes/usersRoutes.js";
import session from "express-session";
import flash from "connect-flash";

// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create the Express application
const app = express();
app.set("trust proxy", 1);

// Configure EJS as the template engine
app.set("view engine", "ejs");

// Set the location of EJS templates
app.set("views", path.join(__dirname, "src/views"));

// Set the port
const PORT = process.env.PORT || 3000;

// Serve static files from the public folder
app.use(express.static(path.join(__dirname, "public")));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60,
    },
  })
);

app.use(flash());

// Make flash messages and authentication status
// available to all EJS templates.
app.use((req, res, next) => {
  res.locals.successMessages = req.flash("success");
  res.locals.errorMessages = req.flash("error");

  // Make the authenticated user available to views.
  res.locals.currentUser = req.session.user || null;

  // Determine whether the visitor is logged in.
  res.locals.isLoggedIn = Boolean(req.session.user);

  // Determine whether the authenticated user is an admin.
  res.locals.isAdmin =
    req.session.user?.role_name === "admin";

  next();
});

// Home route
app.get("/", (req, res) => {
  res.render("index", {
    title: "Home"
  });
});

// Organization routes (MVC)
app.use("/", organizationsRoutes);

// Project routes (MVC)
app.use("/", projectsRoutes);

// Category routes (MVC)
app.use("/", categoriesRoutes);
// User authentication routes (MVC)
app.use("/", usersRoutes);

// Handle routes that do not exist
app.use((req, res) => {
  res.status(404).render("404", {
    title: "Page Not Found",
  });
});

// Handle unexpected server errors
app.use((error, req, res, next) => {
  console.error("Server error:", error);
  console.error("Error message:", error.message);
  console.error("Error stack:", error.stack);
  res.status(500).render("500", {
    title: "Internal Server Error",
  });
});

// Start the server
app.listen(process.env.PORT || 3000, async () => {
  try {
    await testConnection();
    console.log("Database connection test completed successfully.");
    console.log("Server is running on port " + (process.env.PORT || 3000));
  } catch (error) {
    console.error("Error connecting to the database:", error.message);
  }
});