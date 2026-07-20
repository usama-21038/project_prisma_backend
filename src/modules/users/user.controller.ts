// controller er kaj holo request ar response k control korbe
// request theke body neowa or body theke cookies neowa
// response pathano

import  httpsStatus  from 'http-status';
import { Request, Response} from "express";
import { prisma } from "../../lib/prisma";
import config from "../../config";
import bcrypt from 'bcryptjs';
import { userService } from './user.service';

const registerUser=async(req:Request,res:Response)=>{
 try {
       const payload=req.body;
    const user=await userService.registerUserIntoDB(payload);
   

    res.status(httpsStatus.CREATED).json({
        success: true,
        statusCode:httpsStatus.CREATED,
        message:"User registered successfully!",
        data:{
            user
        }
    });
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

export const userController={
    registerUser
}