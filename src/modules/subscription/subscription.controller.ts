import  httpsStatus  from 'http-status';
import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { subscriptionServices } from "./subscription.service";
import { sendResponse } from "../../utils/sendResponse";

const createCheckoutSession=catchAsync(async (req:Request, res:Response,next:NextFunction) => {
    const userId=req.user?.id;

    const result=await subscriptionServices.createCheckoutSection(userId as string);

    sendResponse(res,{
        success:true,
        statusCode:httpsStatus.OK,
        message:"Checkout session created successfully",
        data:result
    })

});



export const subscriptionController={
    createCheckoutSession
}