import { AppError } from "../errors/AppError.js"
import { find_user_by_email, create_user, find_user_by_email_with_password } from "../repositories/user.repository.js";
import bcrypt from 'bcrypt'
import { signAccessToken } from "../lib/jwt.js";
import { logger } from "../lib/logger.js";

export const registerUser = async function(email, password) {

    if(password.length < 6){
        throw new AppError(400, 'Password must be atleast 6 chars.')
    }

    const normalizeEmail = email.toLowerCase().trim();

    // check if already this email is present in DB.

    const existingUser = await find_user_by_email(normalizeEmail);
    if(existingUser){
        throw new AppError(400, 'Email already exists.')
    }

    const passwordHash = await bcrypt.hash(password, 10);

    return await create_user(normalizeEmail, passwordHash);
}

export const loginUser = async function(email, password) {

    if(password.length < 6){
        throw new AppError(400, 'Password must be atleast 6 chars.')
    }

    const noramlizeEmail = email.toLowerCase().trim();

    const existingUser = await find_user_by_email_with_password(noramlizeEmail)

    if(!existingUser) {
        throw new AppError(401, 'Invalid email or password')
    }

    const isPasswordValid = await bcrypt.compare(password, existingUser.password_hash)
    if(!isPasswordValid){
        throw new AppError(401, 'Invalid email or password')
    }

    const accessToken = signAccessToken({
        userId: existingUser.id,
        email: existingUser.email,
        role: existingUser.role,
    })

    logger.info(`user loggedin : ${email}`)

    return accessToken; 
    
}