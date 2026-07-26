import  httpsStatus  from 'http-status';
import { NextFunction, Request, Response } from "express";

// higher order function
export const catchAsync=(fn:Function)=>{
    return async(req:Request,res:Response,next:NextFunction)=>{
        try {
            await fn(req,res,next)
        } catch (error) {
            console.log(error);
            const errorMessage = (error as Error).message || "Something went wrong";
            const normalizedMessage = errorMessage.toLowerCase();

            let statusCode: number = httpsStatus.INTERNAL_SERVER_ERROR;
            let message = "Request failed";

            if (normalizedMessage.includes("forbidden") || normalizedMessage.includes("permission")) {
                statusCode = httpsStatus.FORBIDDEN;
                message = "Forbidden";
            } else if (normalizedMessage.includes("not logged in") || normalizedMessage.includes("jwt") || normalizedMessage.includes("token")) {
                statusCode = httpsStatus.UNAUTHORIZED;
                message = "Unauthorized";
            } else if (normalizedMessage.includes("not found")) {
                statusCode = httpsStatus.NOT_FOUND;
                message = "Not Found";
            }

            res.status(statusCode).json({
                success: false,
                statusCode,
                message,
                error: errorMessage
            });
        }
    }
}