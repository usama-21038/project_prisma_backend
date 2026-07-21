import  httpsStatus  from 'http-status';
import { NextFunction, Request, Response } from "express";

// higher order function
export const catchAsync=(fn:Function)=>{
    return async(req:Request,res:Response,next:NextFunction)=>{
        try {
            await fn(req,res,next)
        } catch (error) {
            console.log(error);
    res.status(httpsStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        statusCode: httpsStatus.INTERNAL_SERVER_ERROR,
        message: "Failed to register user!",
        error:(error as Error).message
    });
        }
    }
}