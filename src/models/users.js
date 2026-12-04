import bcrypt from "bcrypt";
import db from "./db.js";

/**
 * Creates a new user with the standard user role.
 * The password must already be hashed before calling this function.
 *
 * @param {string} name - The user's full name.
 * @param {string} email - The user's email address.
 * @param {string} passwordHash - The bcrypt password hash.
 * @returns {Promise<number>} The newly created user's ID.
 */
export const createUser = async (name, email, passwordHash) => {
    const sql = `
        INSERT INTO users (
            name,
            email,
            password_hash,
            role_id
        )
        VALUES (
            $1,
            $2,
            $3,
            (SELECT role_id FROM roles WHERE role_name = 'user')
        )
        RETURNING user_id;
    `;

    const result = await db.query(sql, [
        name,
        email,
        passwordHash
    ]);

    return result.rows[0].user_id;
};

/**
 * Retrieves a registered user by email address.
 *
 * @param {string} email - The user's email address.
 * @returns {Promise<Object|null>} The user record or null.
 */
export const findUserByEmail = async (email) => {
    const sql = `
        SELECT
            u.user_id,
            u.name,
            u.email,
            u.password_hash,
            u.role_id,
            r.role_name
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        WHERE u.email = $1;
    `;

    const result = await db.query(sql, [
        email.trim().toLowerCase()
    ]);

    return result.rows[0] || null;
};

/**
 * Verifies a submitted password against a stored bcrypt hash.
 *
 * @param {string} password - The submitted password.
 * @param {string} passwordHash - The stored bcrypt hash.
 * @returns {Promise<boolean>} Whether the password matches.
 */
export const verifyPassword = async (password, passwordHash) => {
    return await bcrypt.compare(password, passwordHash);
};

/**
 * Authenticates a user using their email and password.
 *
 * @param {string} email - The user's email address.
 * @param {string} password - The submitted password.
 * @returns {Promise<Object|null>} The authenticated user
 * without the password hash, or null if authentication fails.
 */
export const authenticateUser = async (email, password) => {
    // Reject invalid credentials and oversized passwords.
    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        return null;
    }

    // Retrieve the user from the database.
    const user = await findUserByEmail(email);

    if (!user) {
        return null;
    }

    // Verify the submitted password.
    const isPasswordValid = await verifyPassword(
        password,
        user.password_hash
    );

    if (!isPasswordValid) {
        return null;
    }

    // Return only the information required for authentication.
    return {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role_id: user.role_id,
        role_name: user.role_name
    };
};

/**
 * Retrieves all registered users and their assigned roles.
 */
export const getAllUsers = async () => {
    const sql = `
        SELECT
            u.user_id,
            u.name,
            u.email,
            r.role_name
        FROM users u
        JOIN roles r
            ON u.role_id = r.role_id
        ORDER BY u.name ASC;
    `;

    const result = await db.query(sql);

    return result.rows;
};