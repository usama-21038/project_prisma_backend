import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";
import { ILoginUser } from "./auth.interface"
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import config from "../../config";
import { jwtUtils } from "../../utils/jwt";


const loginUser=async(payload: ILoginUser)=>{
    const {email, password} = payload;

    const user=await prisma.user.findUniqueOrThrow({
        where:{
            email
        }
    })
 if(user.activeStatus==="BLOCKED"){
            throw new Error("Your account has been blocked. Please contact support.");
         }


    // user password match or not
    const isPasswordMatched=await bcrypt.compare(password,user.password);
    if(!isPasswordMatched){
        throw new Error("Incorrect password!");
    }

    const jwtPayload={
  id:user.id,
        name:user.name,
        email:user.email,
        role:user.role
    }

    // access token
//     const accessToken=jwt.sign(jwtPayload,config.jwt_access_secret,{
//         // jwt token er expire time
//         expiresIn:config.jwt_access_expires_in
//     }as SignOptions
// )
const accessToken=jwtUtils.createToken(
    jwtPayload,
    config.jwt_access_secret,
    config.jwt_access_expires_in as SignOptions

)

    // refreshToken
//     const refreshToken=jwt.sign(jwtPayload,config.jwt_refresh_secret,{
//         // jwt token er expire time
//         expiresIn:config.jwt_refresh_expires_in
//     }as SignOptions
// )
const refreshToken=jwtUtils.createToken(
    jwtPayload,
    config.jwt_refresh_secret,
    config.jwt_refresh_expires_in as SignOptions
)

    return {
        accessToken,
        refreshToken
    }
}

const refreshToken=async(refreshToken:string)=>{
    const verifiedRefreshToken=jwtUtils.verifyToken(refreshToken, config.jwt_refresh_secret);

    if(!verifiedRefreshToken.success){
        throw new Error(verifiedRefreshToken.error);
    }
    const {id}=verifiedRefreshToken.data as JwtPayload;

    const user=await prisma.user.findUniqueOrThrow({
        where:{
            id
        }
    })

    if(user.activeStatus==="BLOCKED"){
        throw new Error("Your account has been blocked. Please contact support.");
    }

    const jwtPayload={
        id,
        name:user.name,
        email:user.email,
        role:user.role
    }

    const newAccessToken=jwtUtils.createToken(
        jwtPayload,
        config.jwt_access_secret,
        config.jwt_access_expires_in as SignOptions
    );

    return {
        accessToken:newAccessToken
    }
}

export const authService={
    loginUser,
    refreshToken
}
