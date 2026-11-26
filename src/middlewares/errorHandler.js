import { AppError } from "../errors/AppError.js";
import { logger } from "../lib/logger.js";

export function errorHandler(err, req, res, next) {

    if(err instanceof AppError){
        res.status(err.statusCode).json({
            success: false,
            message: err.message
        })
        return;
    }

    logger.error({err}, "An error occurred");

    res.status(500).json({ success : false, message: "Internal Server Error" });
}