import { AppError } from "../errors/AppError.js"
import { admin_update_task_status, create_task, delete_task_by_id, find_queried_tasks, find_task_by_id_and_userid, get_user_all_tasks, update_task_by_id } from "../repositories/tasks.repository.js";


// status validation  ('open', 'in progress', 'resolved')

const VALID_STATUSES = ['open', 'in progress', 'resolved'];

// ========================
// ====== USERS ===========
// ========================

export const createUserTask = async function(userId, title) {

    if (!userId) {
        throw new AppError(401, "Unauthorized.");
    }
    if(typeof title !== 'string'){
        throw new AppError(400, 'Title is invalid.')
    }

    const trimmedTitle = title.trim();
    if(trimmedTitle.length === 0){
        throw new AppError(400, "Title cannot be empty.");
    }
    if(trimmedTitle.length > 100){
        throw new AppError(400, 'Title must be 100 chars or less.')
    }

    return create_task(userId, trimmedTitle);   
}

export const getUserTasks = function(userId){
    
    if(!userId) {
        return next(new AppError(401, "Unauthorized."));
    }

    return get_user_all_tasks(userId);
}

export const getUserTaskById = function(taskId, userId){
    if(!userId) {
        return next(new AppError(401, "Unauthorized."));
    }

    const task = find_task_by_id_and_userid(taskId, userId)

    if(!task){
        throw new AppError(404, `Task ${taskId} not found.`)
    }

    return task;
}

export const updateUserTask = async function(taskId, userId, title, status) {
    if(!userId) {
        return next(new AppError(401, "Unauthorized."));
    }

    if(!title || !status){
        res.status(400, `Invalid title or status.`);
    }

    // title validation
    if(typeof title !== 'string'){
        throw new AppError(400, 'Title is invalid.')
    }

    const trimmedTitle = title.trim();

    if(trimmedTitle.length === 0){
        throw new AppError(400, "Title cannot be empty.");
    }
    if(trimmedTitle.length > 100){
        throw new AppError(400, 'Title must be 100 chars or less.')
    }


    if (!VALID_STATUSES.includes(status)) {
        throw new AppError(400, "Status can only be 'open', 'in progress' or 'resolved'.");
    }

    const result = await update_task_by_id(taskId, userId, trimmedTitle, status);

    if(!result){
        throw new AppError(400, `Task ${taskId} updation failed.`);
    }

    return result;
}

export const deleteTask = async function(taskId, userId){

    const result = await delete_task_by_id(taskId, userId);

    if(!result){
        throw new AppError(400, `Deletion failed against task id : ${taskId}`);
    }

    return result;
}

// =====================
// ===== ADMIN =========
// =====================


export const getAdminTasks = async function(query){
    const search = query.search?.trim() || undefined;
    const status = query.status?.trim() || undefined;

    if(status && !VALID_STATUSES.includes(status)){
        throw new AppError(400, 'Invalid task status');
    }

    const tasks = await find_queried_tasks(search, status);
    return tasks;
   
}

export const adminTaskUpdate = async function(taskId, status){
    if(!taskId || !status){
        throw new AppError(400, "Invalid taskId or status");
    }

    const validatedStatus = status.toLowerCase().trim();

    if(!VALID_STATUSES.includes(validatedStatus)){
        throw new AppError(400, "Invalid status, status can be only ('open', 'in progress', 'resolved')");
    }

    const result = await admin_update_task_status(taskId, validatedStatus);
    return result;
}