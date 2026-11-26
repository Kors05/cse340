import {
  getAllCategories,
  getCategoryById,
  getProjectsByCategoryId,
  createCategory,
  updateCategory,
} from "../models/categories.js";

// Validate PostgreSQL integer IDs
const isValidCategoryId = (id) => {
  return /^[1-9]\d*$/.test(id) &&
    Number(id) <= 2147483647;
};

// Display all service project categories
export const getCategories = async (req, res, next) => {
  try {
    const categories = await getAllCategories();

    res.render("categories", {
      title: "Service Project Categories",
      categories,
    });
  } catch (error) {
    next(error);
  }
};

// Display an individual category and its projects
export const getCategoryDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidCategoryId(id)) {
      return res.status(404).render("404", {
        title: "Category Not Found",
      });
    }

    const category = await getCategoryById(id);

    if (!category) {
      return res.status(404).render("404", {
        title: "Category Not Found",
      });
    }

    const projects = await getProjectsByCategoryId(id);

    res.render("category-details", {
      title: category.name,
      category,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

// Display the create category form
export const showNewCategoryForm = (req, res) => {
  res.render("new-category", {
    title: "Create New Category",
  });
};

// Process the create category form
export const processNewCategoryForm = async (req, res, next) => {
  try {
    const { name } = req.body;

    const categoryId = await createCategory(name.trim());

    req.flash("success", "Category created successfully.");

    res.redirect(`/category/${categoryId}`);
  } catch (error) {
    if (
      error.code === "23505" &&
      error.constraint === "category_name_key"
    ) {
      req.flash("error", "A category with this name already exists.");

      return res.redirect("/new-category");
    }

    next(error);
  }
};

// Display the edit category form
export const showEditCategoryForm = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidCategoryId(id)) {
      return res.status(404).render("404", {
        title: "Category Not Found",
      });
    }

    const category = await getCategoryById(id);

    if (!category) {
      return res.status(404).render("404", {
        title: "Category Not Found",
      });
    }

    res.render("edit-category", {
      title: "Edit Category",
      category,
    });
  } catch (error) {
    next(error);
  }
};

// Process the edit category form
export const processEditCategoryForm = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!isValidCategoryId(id)) {
      return res.status(404).render("404", {
        title: "Category Not Found",
      });
    }

    const category = await getCategoryById(id);

    if (!category) {
      return res.status(404).render("404", {
        title: "Category Not Found",
      });
    }

    await updateCategory(id, name.trim());

    req.flash("success", "Category updated successfully.");

    res.redirect(`/category/${id}`);
  } catch (error) {
    if (
      error.code === "23505" &&
      error.constraint === "category_name_key"
    ) {
      req.flash("error", "A category with this name already exists.");

      return res.redirect(`/edit-category/${req.params.id}`);
    }

    next(error);
  }
};