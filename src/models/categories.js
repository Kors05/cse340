
import db from "./db.js";

// Retrieve all categories from PostgreSQL
export const getAllCategories = async () => {
  const result = await db.query(
    `SELECT category_id, name
     FROM category
     ORDER BY name`
  );

  return result.rows;
};


 
// Retrieve all categories associated with a project
export const getCategoriesByProjectId = async (projectId) => {
  const result = await db.query(
    `SELECT
      c.category_id,
      c.name
    FROM category c
    JOIN project_category pc
      ON c.category_id = pc.category_id
    WHERE pc.project_id = $1
    ORDER BY c.name`,
    [projectId]
  );

  return result.rows;
};


 
// Retrieve a single category by its ID
export const getCategoryById = async (id) => {
  const result = await db.query(
    `SELECT
      category_id,
      name
    FROM category
    WHERE category_id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
};

// Retrieve all projects associated with a category
export const getProjectsByCategoryId = async (categoryId) => {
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
    JOIN project_category pc
      ON p.project_id = pc.project_id
    JOIN organization o
      ON p.organization_id = o.organization_id
    WHERE pc.category_id = $1
    ORDER BY p.date ASC NULLS LAST, p.name ASC`,
    [categoryId]
  );

  return result.rows;
};


export const createCategory = async (name) => {
  const result = await db.query(
    `INSERT INTO category (name)
     VALUES ($1)
     RETURNING category_id`,
    [name]
  );

  return result.rows[0].category_id;
};

export const updateCategory = async (id, name) => {
  const result = await db.query(
    `UPDATE category
     SET name = $1
     WHERE category_id = $2
     RETURNING category_id`,
    [name, id]
  );

  if (result.rows.length === 0) {
    throw new Error("Category not found");
  }

  return result.rows[0].category_id;
};


export const updateProjectCategories = async (
  projectId,
  categoryIds
) => {
  const client = await db.connect();

  try {
    await client.query("BEGIN");

    // Remove existing category assignments
    await client.query(
      `DELETE FROM project_category
       WHERE project_id = $1`,
      [projectId]
    );

    // Insert the newly selected categories
    for (const categoryId of categoryIds) {
      await client.query(
        `INSERT INTO project_category
          (project_id, category_id)
         VALUES ($1, $2)`,
        [projectId, categoryId]
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
