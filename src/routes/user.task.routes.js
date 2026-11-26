import { Router } from "express";
import { authenticate } from "../middlewares/auth.js";
import { createUserTask, deleteTask, getUserTaskById, getUserTasks, updateUserTask } from "../services/tasks.service.js";

export const userTaskRouter = Router();

// File level protection - used when all routes expect a middleware, 
// so to put them individually on each route rather use this step.
userTaskRouter.use(authenticate);

userTaskRouter.post("/", async(req, res, next) => {
    try{
        const title = req.body?.title;
        const userId = req.user?.userId;

        const task = await createUserTask(userId, title);
        
        res.status(201).json({
            success: true,
            data: task
        })
    }catch(error) {
        next(error)
    }
})

userTaskRouter.get('/', async(req, res, next) => {
    try{
        const userId = req.user?.userId;

        const results = await getUserTasks(userId);

        res.status(200).json({
            success: true,
            data: results
        })
    }catch(error){
        next(error)
    }
})


userTaskRouter.get('/:taskId', async(req, res, next) => {
    try{
        const task = await getUserTaskById(req.params.taskId, req.user.userId)
        res.status(200).json({
            success: true,
            data: task
        })
    }
    catch(error){
        next(error);
    }
})

userTaskRouter.patch('/:taskId', async(req, res, next) =>{
    try {
        const userId = req.user.userId;
        const taskId = req.params.taskId;
        const {title, status} = req.body;

        const result = await updateUserTask(taskId, userId, title, status);
        res.status(200).json({
            success: true,
            data: result
        })
    }catch(error){
        next(error);
    }
})

userTaskRouter.delete('/:taskId', async(req, res, next) => {
    try{
        const taskId = req.params.taskId;
        const userId = req.user.userId;

        const result = await deleteTask(taskId, userId);

        res.status(200).json({
            success: true,
            data: result
        })
    }catch(error){
        next(error);
    }
})