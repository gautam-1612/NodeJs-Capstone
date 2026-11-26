import { pool } from "../lib/db.js";

// =====================
// ===== USERS =========
// =====================

export const create_task = async function(userId, title){
    const result = await pool.query(`
        INSERT INTO support_tasks(title, user_id) VALUES
        ($1, $2 )
        RETURNING id, title, status, user_id, created_at, updated_at
         `
        , [title, userId]);

    return result.rows[0];
}

export const get_user_all_tasks = async function(userId){
    const result = await pool.query(`
        SELECT * FROM support_tasks
        WHERE user_id = $1
        `, [userId])
    
    return result.rows;
}

export const find_task_by_id_and_userid = async function(taskId, userId){
    const result = await pool.query(`
        SELECT * FROM support_tasks
        WHERE id = $1 AND user_id = $2
        `, [taskId, userId])

    return result.rows ?? null;
}

export const update_task_by_id = async function(taskId, userId, title, status) {
    const result = await pool.query(`
        UPDATE support_tasks
        SET title = $1, status = $2, updated_at = NOW()
        WHERE id = $3 AND user_id = $4
        RETURNING id, title, status, user_id, created_at, updated_at
        `, [title, status, taskId, userId]);

    return result.rows[0] ?? null;
}

export const delete_task_by_id = async function(taskId, userId) {
    const result = await pool.query(`
        
        DELETE FROM support_tasks
        WHERE id = $1 AND user_id = $2
        RETURNING id, title, status, user_id
        `, [taskId, userId])
    return result.rows[0] ?? null;
}


// =====================
// ===== ADMIN =========
// =====================


export const find_queried_tasks = async function (search, status){
    const conditions = [];
    const values = [];
    
    let paramIndex = 1;

    if(search){
        conditions.push(`title ILIKE $${paramIndex}`)
        values.push(`%${search}%`)
        paramIndex++;
    }
    if(status){
        conditions.push(`status ILIKE $${paramIndex}`)
        values.push(`%${status}%`)
        paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ''
    const result = await pool.query(`
        SELECT * FROM support_tasks
        ${whereClause}
        ORDER BY created_at DESC
        `, values)
 
    return result.rows;
}


export const admin_update_task_status = async function(taskId, status){
    const result = await pool.query(`
        UPDATE support_tasks 
        SET status = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING id, title, status, user_id, created_at, updated_at
        `, [status, taskId]);

    return result.rows[0] ?? null;
}