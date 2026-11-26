import { AppError } from "../errors/AppError.js"
import { verifyAccessToken } from "../lib/jwt.js";

export const authenticate = function(req, res, next){
    const authHeader = req.headers.authorization

    // Jwt token is coming from request.
    // req.header.authorization: Bearer <token>

    if(!authHeader?.startsWith('Bearer ')){
        next(new AppError(401, "Access code token required."))
        return;
    }

    const token = authHeader.split(' ')[1]; // removing beared and space, taking token

    req.user = verifyAccessToken(token);

    next(); 
}