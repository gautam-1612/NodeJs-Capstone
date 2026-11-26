import {Router} from 'express';
import { authenticate } from '../middlewares/auth.js';
import { requireAdmin } from '../middlewares/admin.js';
import { adminTaskUpdate, getAdminTasks } from '../services/tasks.service.js';

export const adminTaskRouter = Router();

adminTaskRouter.use(authenticate, requireAdmin);

adminTaskRouter.get('/', async(req, res, next) => {
    try{
        const data = await getAdminTasks(req.query);
        res.status(200).json({
            success: true,
            data: data
        })

    }catch(error){
        next(error);
    }
})

adminTaskRouter.patch('/', async(req, res, next) => {
    try{
        const taskId = req.query.taskId;
        const status = req.body.status;
        const taskUpdate = await adminTaskUpdate(taskId, status);
        res.status(200).json({
            success: true,
            data: taskUpdate
        })
    }catch(error){
        next(error);
    }
})

 