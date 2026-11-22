
import { Pool } from "pg";

// Create a PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DB_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

// Enable SQL query logging during development
const enableSqlLogging =
  process.env.NODE_ENV === "development" &&
  process.env.ENABLE_SQL_LOGGING === "true";

let db = pool;

if (enableSqlLogging) {
  db = {
    // Execute and log regular SQL queries
    query: async (text, params) => {
      const start = Date.now();

      try {
        const result = await pool.query(text, params);

        console.log("Executed query:", {
          text: text.replace(/\s+/g, " ").trim(),
          duration: `${Date.now() - start}ms`,
          rows: result.rowCount,
        });

        return result;
      } catch (error) {
        console.error("Error in query:", error.message);
        throw error;
      }
    },

    // Support transactions using a dedicated client
    connect: async () => {
      return await pool.connect();
    },

    // Close the connection pool
    end: async () => {
      await pool.end();
    },
  };
}

// Test the PostgreSQL database connection
const testConnection = async () => {
  try {
    const result = await db.query(
      "SELECT NOW() AS current_time"
    );

    console.log(
      "Database connection successful:",
      result.rows[0].current_time
    );

    return true;
  } catch (error) {
    console.error(
      "Database connection failed:",
      error.message
    );

    throw error;
  }
};

export { db as default, testConnection };
