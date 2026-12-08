import {
  getUpcomingProjects,
  getProjectById,
  createProject,
  updateProject,
  isProjectVolunteer,
  addProjectVolunteer,
  removeProjectVolunteer,
} from "../models/projects.js";

import {
  getAllCategories,
  getCategoriesByProjectId,
  updateProjectCategories,
} from "../models/categories.js";

import {
  getAllOrganizations,
} from "../models/organizations.js";

// Display the next five upcoming service projects
export const getProjects = async (req, res, next) => {
  try {
    const projects = await getUpcomingProjects();

    res.render("projects", {
      title: "Upcoming Service Projects",
      projects,
    });
  } catch (error) {
    next(error);
  }
};

// Display an individual service project
export const getProjectDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    const project = await getProjectById(id);

    const user = req.session.user;
const isVolunteer = user
  ? await isProjectVolunteer(user.user_id, id)
  : false;

    if (!project) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    const categories = await getCategoriesByProjectId(id);

    res.render("project-details", {
  title: project.name,
  project,
  categories,
  isVolunteer,
});
  } catch (error) {
    next(error);
  }
};

// Display the create project form
export const showNewProjectForm = async (req, res, next) => {
  try {
    const organizations = await getAllOrganizations();

    res.render("new-project", {
      title: "Create New Service Project",
      organizations,
    });
  } catch (error) {
    next(error);
  }
};

// Process the create project form
export const processNewProjectForm = async (req, res, next) => {
  try {
    const {
      name,
      description,
      location,
      date,
      organizationId,
    } = req.body;

    const projectId = await createProject(
      name.trim(),
      description.trim(),
      location.trim(),
      date || null,
      organizationId
    );

    req.flash(
      "success",
      "Service project created successfully."
    );

    res.redirect(`/project/${projectId}`);
  } catch (error) {
    next(error);
  }
};

// Display the edit project form
export const showEditProjectForm = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    const project = await getProjectById(id);

    if (!project) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    const organizations = await getAllOrganizations();

    res.render("edit-project", {
      title: "Edit Service Project",
      project,
      organizations,
    });
  } catch (error) {
    next(error);
  }
};

// Process the edit project form
export const processEditProjectForm = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    const existingProject = await getProjectById(id);

    if (!existingProject) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    const {
      name,
      description,
      location,
      date,
      organizationId,
    } = req.body;

    await updateProject(
      id,
      name.trim(),
      description.trim(),
      location.trim(),
      date || null,
      organizationId
    );

    req.flash(
      "success",
      "Service project updated successfully."
    );

    res.redirect(`/project/${id}`);
  } catch (error) {
    next(error);
  }
};

// Display the category assignment form
export const showAssignCategoriesForm = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    console.log("CATEGORY ASSIGNMENT ROUTE REACHED:", projectId);

    // Validate the project ID
    if (!/^[1-9]\d*$/.test(projectId)) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    // Retrieve the selected project
    const project = await getProjectById(projectId);

    if (!project) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    // Retrieve all available categories
    const categories = await getAllCategories();

    // Retrieve categories already assigned to the project
    const assignedCategories =
      await getCategoriesByProjectId(projectId);

    // Convert assigned category IDs to numbers
    const assignedCategoryIds = assignedCategories.map(
      (category) => Number(category.category_id)
    );

    // Display the category assignment form
    res.render("assign-categories", {
      title: "Assign Project Categories",
      project,
      categories,
      assignedCategoryIds,
    });
  } catch (error) {
    next(error);
  }
};

// Process category assignments
export const processAssignCategories = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    // Validate the project ID
    if (!/^[1-9]\d*$/.test(projectId)) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    // Verify that the project exists
    const project = await getProjectById(projectId);

    if (!project) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    // Retrieve submitted checkbox values
    const submittedCategories = req.body.categoryIds;

    // Normalize the values into an array
    const categoryIds = submittedCategories === undefined
      ? []
      : Array.isArray(submittedCategories)
        ? submittedCategories
        : [submittedCategories];

    // Retrieve valid categories from PostgreSQL
    const validCategories = await getAllCategories();

    const validCategoryIds = new Set(
      validCategories.map(
        (category) => String(category.category_id)
      )
    );

    const selectedCategoryIds = categoryIds.map(String);

    // Validate submitted category IDs
    const hasInvalidCategory = selectedCategoryIds.some(
      (id) =>
        !/^[1-9]\d*$/.test(id) ||
        !validCategoryIds.has(id)
    );

    if (hasInvalidCategory) {
      req.flash(
        "error",
        "One or more selected categories are invalid."
      );

      return res.redirect(
        `/assign-categories/${projectId}`
      );
    }

    // Remove duplicate selections
    const uniqueCategoryIds = [
      ...new Set(selectedCategoryIds),
    ];

    // Save the selected categories
    await updateProjectCategories(
      projectId,
      uniqueCategoryIds
    );

    req.flash(
      "success",
      "Project categories updated successfully."
    );

    res.redirect(`/project/${projectId}`);
  } catch (error) {
    next(error);
  }
};

// Sign up a logged-in user to volunteer for a project
export const volunteerForProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    const project = await getProjectById(id);

    if (!project) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    await addProjectVolunteer(req.session.user.user_id, id);

    req.flash("success", "You have successfully signed up to volunteer.");

    res.redirect(`/project/${id}`);
  } catch (error) {
    next(error);
  }
};

// Remove a logged-in user's volunteer signup
export const withdrawFromProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    const project = await getProjectById(id);

    if (!project) {
      return res.status(404).render("404", {
        title: "Project Not Found",
      });
    }

    await removeProjectVolunteer(req.session.user.user_id, id);

    req.flash("success", "You have withdrawn from this project.");

    res.redirect(`/project/${id}`);
  } catch (error) {
    next(error);
  }
};
