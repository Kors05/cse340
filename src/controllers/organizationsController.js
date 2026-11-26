import {
  getAllOrganizations,
  getOrganizationById,
  getProjectsByOrganizationId,
  createOrganization,
  updateOrganization,
} from "../models/organizations.js";

import {
  DEFAULT_LOGO,
  getAvailableOrganizationLogos,
  resolveOrganizationLogo,
} from "../utils/organizationLogos.js";

// Display all partner organizations
export const getOrganizations = async (req, res, next) => {
  try {
    const organizations = await getAllOrganizations();

    const organizationsWithLogos = organizations.map(
      (organization) => ({
        ...organization,
        logo_filename: resolveOrganizationLogo(
          organization.logo_filename
        ),
      })
    );

    res.render("organizations", {
      title: "Organizations",
      organizations: organizationsWithLogos,
    });
  } catch (error) {
    next(error);
  }
};

// Display a single organization and its service projects
export const getOrganizationDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("404", {
        title: "Organization Not Found",
      });
    }

    const organization = await getOrganizationById(id);

    if (!organization) {
      return res.status(404).render("404", {
        title: "Organization Not Found",
      });
    }

    organization.logo_filename = resolveOrganizationLogo(
      organization.logo_filename
    );

    const projects = await getProjectsByOrganizationId(id);

    res.render("organization-details", {
      title: organization.name,
      organization,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

// Display the create organization form
export const showNewOrganizationForm = (req, res, next) => {
  try {
    res.render("new-organization", {
      title: "Create New Organization",
      availableLogos: getAvailableOrganizationLogos(),
      defaultLogo: DEFAULT_LOGO,
    });
  } catch (error) {
    next(error);
  }
};

// Process the create organization form
export const processNewOrganizationForm = async (req, res, next) => {
  try {
    const { name, description, contactEmail, logoFilename } = req.body;

    const organizationId = await createOrganization(
      name.trim(),
      description.trim(),
      contactEmail.trim(),
      resolveOrganizationLogo(
        logoFilename?.trim() || DEFAULT_LOGO
      )
    );

    req.flash("success", "Organization created successfully.");

    res.redirect(`/organization/${organizationId}`);
  } catch (error) {
    next(error);
  }
};

// Display the edit organization form
export const showEditOrganizationForm = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("404", {
        title: "Organization Not Found",
      });
    }

    const organization = await getOrganizationById(id);

    if (!organization) {
      return res.status(404).render("404", {
        title: "Organization Not Found",
      });
    }

    organization.logo_filename = resolveOrganizationLogo(
      organization.logo_filename
    );

    res.render("edit-organization", {
      title: "Edit Organization",
      organization,
      availableLogos: getAvailableOrganizationLogos(),
      defaultLogo: DEFAULT_LOGO,
    });
  } catch (error) {
    next(error);
  }
};

// Process the edit organization form
export const processEditOrganizationForm = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, contactEmail, logoFilename } = req.body;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("404", {
        title: "Organization Not Found",
      });
    }

    const existingOrganization = await getOrganizationById(id);

    if (!existingOrganization) {
      return res.status(404).render("404", {
        title: "Organization Not Found",
      });
    }

    await updateOrganization(
      id,
      name.trim(),
      description.trim(),
      contactEmail.trim(),
      resolveOrganizationLogo(
        logoFilename?.trim() || existingOrganization.logo_filename
      )
    );

    req.flash("success", "Organization updated successfully.");

    res.redirect(`/organization/${id}`);
  } catch (error) {
    next(error);
  }
};