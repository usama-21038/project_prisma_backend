
import { NextFunction, Request, Response, Router } from "express";
import { prisma } from "../../lib/prisma";
import config from "../../config";
import bcrypt from 'bcryptjs';
import { userController } from './user.controller';
import { jwtUtils } from '../../utils/jwt';
import { Role } from '../../../generated/prisma/enums';
import  httpStatus  from 'http-status';
import { catchAsync } from "../../utils/catchAsync";
import { JwtPayload } from "jsonwebtoken";
import { auth } from "../../middlewares/auth";


const router=Router();


router.post("/register",userController.registerUser)


router.get("/me",
//     (req:Request,res:Response,next:NextFunction)=>{
//     console.log(req.cookies);
//        const {accessToken}=req.cookies;
//         console.log(accessToken);
    
//        const verifiedToken=jwtUtils.verifyToken(accessToken, config.jwt_access_secret);
  
//        if(!verifiedToken.success){
//             throw new Error(verifiedToken.error);
//        }
       

//          const {email,name,id,role}=verifiedToken.data as JwtPayload;

        

//          //    const requiredRoles=["ADMIN","USER","AUTHOR"];
//     const requiredRoles=[Role.ADMIN,Role.USER,Role.AUTHOR]
//    //role match korle login korte dibe otherwise autke dibe
//    if(!requiredRoles.includes(role)){
//     return res.status(403).json({
//         success:false,
//         statusCode: httpStatus.FORBIDDEN,
//         message:"Forbidden. You don't have permission to access this resource."
//     })
//    }
//    req.user={
//     email,
//     name,
//     id,
//     role
//    };

//     next();
   
// },
userController.getMyProfile);


router.put("/my-profile",auth(Role.ADMIN,Role.USER,Role.AUTHOR),userController.updateMyProfile)

auth(Role.ADMIN,Role.USER,Role.AUTHOR)

export const userRouter=router