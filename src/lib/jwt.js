import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';

export const signAccessToken = function(payload) {
    const options = {
        expiresIn: env.jwtAccessExpiresIn
    }

    return jwt.sign(payload, env.jwtAccessSecret, options)
}

export const verifyAccessToken = function(token) {
    try{
        // jwt.verify() returns the decoded payload.
        return jwt.verify(token, env.jwtAccessSecret);  
    }
    catch(error){
        throw new AppError(401, 'JWT verification failed. Invalid or Expired token.')
    }
}


// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI0MzAwZDJmMy03YTZjLTRkNjItYmYxYi05ODM3MGVlYmJiNjUiLCJlbWFpbCI6ImdhdXRhbWJodXNoYW41NTA4Nzc4QGdtYWlsLmNvbSIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk1MTc3Mzg3LCJleHAiOjE3OTUxNzkxODd9.kv12liavaEwtNu-96beUIqgYNql6qlK8O4YWoGyq-BA

// these are separated by dots: 

// HEADER.PAYLOAD.SIGNATURE


// ----------------------------
// ---------HEADER--------
// The jsonwebtoken library automatically creates the header.

// For example, it generates something equivalent to:
// {
//   "alg": "HS256",
//   "typ": "JWT"
// }

// ----------------------------
// ---------SIGNATURE--------

// HMACSHA256(base64url(header) + "." + base64url(payload), JWT_SECRET)
// This is generated using your secret key.