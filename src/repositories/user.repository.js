import { pool } from "../lib/db.js";
import { logger } from "../lib/logger.js";

export const find_user_by_email = async function(email){
    const result = await pool.query(
        "SELECT id, email, role, created_at FROM users WHERE email = $1", [email]
    )

    return result.rows[0] ?? null;
}

export const create_user = async function(email, password_hash) {
    const result = await pool.query(`
        INSERT INTO users (email, password_hash) VALUES ($1, $2)
        RETURNING id, email, role, created_at
        `, [email, password_hash])

    logger.info(`User created: ${email} `)

    return result.rows[0];
}

export const find_user_by_email_with_password = async function (email){
    const result = await pool.query(`
        SELECT id, email, role, created_at, password_hash FROM users 
        WHERE email = $1
        `, [email])

    return result.rows[0] ?? null;
}