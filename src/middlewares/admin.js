import { AppError } from "../errors/AppError.js";

export const requireAdmin = function(req, res, next){
    if(req.user?.role !== 'admin'){
        throw new AppError(403, 'Admin access reqired.')   
    }
    next();
}