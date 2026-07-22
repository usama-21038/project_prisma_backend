// controller er kaj holo request ar response k control korbe
// request theke body neowa or body theke cookies neowa
// response pathano

import  httpsStatus  from 'http-status';
import { NextFunction, Request, Response} from "express";
import { prisma } from "../../lib/prisma";
import config from "../../config";
import bcrypt from 'bcryptjs';
import { userService } from './user.service';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import jwt from "jsonwebtoken"
import { jwtUtils } from '../../utils/jwt';






// const registerUser=async(req:Request,res:Response)=>{
//  try {
//        const payload=req.body;
//     const user=await userService.registerUserIntoDB(payload);
   

//     res.status(httpsStatus.CREATED).json({
//         success: true,
//         statusCode:httpsStatus.CREATED,
//         message:"User registered successfully!",
//         data:{
//             user
//         }
//     });
//  } catch (error) {
//     console.log(error);
//     res.status(httpsStatus.INTERNAL_SERVER_ERROR).json({
//         success: false,
//         statusCode: httpsStatus.INTERNAL_SERVER_ERROR,
//         message: "Failed to register user!",
//         error:(error as Error).message
//     });
//  }
// }




const  registerUser=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
       const payload=req.body;
    const user=await userService.registerUserIntoDB(payload);
   

    // res.status(httpsStatus.CREATED).json({
    //     success: true,
    //     statusCode:httpsStatus.CREATED,
    //     message:"User registered successfully!",
    //     data:{
    //           user
    //     }
    // });
    sendResponse(res, {
        success: true,
        statusCode: httpsStatus.CREATED,
        message: "User registered successfully!",
        data: { user }
    })
})


const getMyProfile=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{





// cookies ta pai ki na saita auge check korbo tarpor ta verify korbo
    // const {accessToken}=req.cookies;
    console.log(req.user,"User request");

//    const verifiedToken=jwtUtils.verifyToken(accessToken, config.jwt_access_secret);
   
//    if(typeof verifiedToken === "string"){
//     throw new Error(verifiedToken);
//    }

   const profile=await userService.getMyProfileFromDB(req.user?.id as string);

    sendResponse(res, {
        success: true,
        statusCode: httpsStatus.OK,
        message: "Profile retrieved successfully!",
        data: { profile }
    });
})

const updateMyProfile=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const userId=req.user?.id as string;
    const payload=req.body;

    const updatedProfile=await userService.updateMyProfileInDB(userId,payload);
    sendResponse(res, {
        success: true,
        statusCode: httpsStatus.OK,
        message: "Profile updated successfully!",
        data: { profile: updatedProfile }
    });
})


export const userController={
    registerUser,
    getMyProfile,
    updateMyProfile
}