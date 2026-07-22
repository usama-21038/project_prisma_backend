import jwt, { JwtPayload, SignOptions } from "jsonwebtoken"

const createToken = (
    payload: JwtPayload,
    secret: string,
    expiresIn?: SignOptions | string | number
) => {
    const options: SignOptions | undefined =
        typeof expiresIn === "object"
            ? (expiresIn as SignOptions)
            : expiresIn
            ? ({ expiresIn } as SignOptions)
            : undefined

    const token = jwt.sign(payload, secret, options)
    return token
}


 const verifyToken=(token:string,secret:string)=>{
   try {
     const verifiedToken=jwt.verify(token,secret)
    return {
        success:true,
        data:verifiedToken
    }
   } catch (error:any) {
    console.log("Token verification failed:",error);
    return {
        success:false,
        error:error.message
    }
   }
 }
export const jwtUtils = {
    createToken,
    verifyToken
}