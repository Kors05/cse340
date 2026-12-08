
import db from "./db.js";

// Retrieve all service projects
export const getAllProjects = async () => {
  const result = await db.query(`
    SELECT
      p.project_id,
      p.name,
      p.description,
      p.location,
      p.date,
      p.organization_id,
      o.name AS organization_name
    FROM project p
    JOIN organization o
      ON p.organization_id = o.organization_id
    ORDER BY p.name
  `);

  return result.rows;
};

// Retrieve the next five upcoming service projects
export const getUpcomingProjects = async () => {
  const result = await db.query(`
    SELECT
      p.project_id,
      p.name,
      p.description,
      p.location,
      p.date,
      p.organization_id,
      o.name AS organization_name
    FROM project p
    JOIN organization o
      ON p.organization_id = o.organization_id
    WHERE p.date >= CURRENT_DATE
    ORDER BY p.date ASC, p.project_id ASC
    LIMIT 5
  `);

  return result.rows;
};


 
// Retrieve a single service project by its ID
export const getProjectById = async (id) => {
  const result = await db.query(
    `SELECT
      p.project_id,
      p.name,
      p.description,
      p.location,
      p.date,
      p.organization_id,
      o.name AS organization_name
    FROM project p
    JOIN organization o
      ON p.organization_id = o.organization_id
    WHERE p.project_id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
};


// Create a new service project
export const createProject = async (
  name,
  description,
  location,
  date,
  organizationId
) => {
  const result = await db.query(
    `INSERT INTO project
      (name, description, location, date, organization_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING project_id`,
    [name, description, location, date, organizationId]
  );

  return result.rows[0].project_id;
};

// Update an existing service project
export const updateProject = async (
  id,
  name,
  description,
  location,
  date,
  organizationId
) => {
  const result = await db.query(
    `UPDATE project
     SET name = $1,
         description = $2,
         location = $3,
         date = $4,
         organization_id = $5
     WHERE project_id = $6
     RETURNING project_id`,
    [name, description, location, date, organizationId, id]
  );

  if (result.rows.length === 0) {
    throw new Error("Project not found");
  }

  return result.rows[0].project_id;
};

// Add a user as a volunteer for a project
export const addProjectVolunteer = async (userId, projectId) => {
  const result = await db.query(
    `INSERT INTO project_volunteers (user_id, project_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, project_id) DO NOTHING
     RETURNING user_id`,
    [userId, projectId]
  );

  return result.rowCount > 0;
};

// Remove a user's volunteer signup
export const removeProjectVolunteer = async (userId, projectId) => {
  const result = await db.query(
    `DELETE FROM project_volunteers
     WHERE user_id = $1 AND project_id = $2
     RETURNING user_id`,
    [userId, projectId]
  );

  return result.rowCount > 0;
};

// Retrieve all projects a user has volunteered for
export const getProjectsByVolunteer = async (userId) => {
  const result = await db.query(
    `SELECT
       p.project_id,
       p.name,
       p.description,
       p.location,
       p.date,
       p.organization_id,
       o.name AS organization_name,
       pv.signup_date
     FROM project_volunteers pv
     JOIN project p
       ON pv.project_id = p.project_id
     JOIN organization o
       ON p.organization_id = o.organization_id
     WHERE pv.user_id = $1
     ORDER BY p.date ASC`,
    [userId]
  );

  return result.rows;
};

// Check whether a user has volunteered for a project
export const isProjectVolunteer = async (userId, projectId) => {
  const result = await db.query(
    `SELECT 1
     FROM project_volunteers
     WHERE user_id = $1 AND project_id = $2`,
    [userId, projectId]
  );

  return result.rowCount > 0;
};