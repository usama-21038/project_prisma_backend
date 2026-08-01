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


//webhook
const handleWebhook=catchAsync(async(req:Request, res:Response,next:NextFunction)=>{
    const event=req.body as Buffer;
    const signature=req.headers['stripe-signature']!;

    const result=await subscriptionServices.handleWebhook(event, signature as string);

    sendResponse(res,{
        success:true,
        statusCode:httpsStatus.OK,
        message:"Webhook received successfully",
        data:{ event, signature }
    })
})



const getSubscriptionStatus=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const userId=req.user?.id
    const result=await subscriptionServices.getSubscriptionStatus(userId as string)
    sendResponse(res,{
        success:true,
        statusCode:httpsStatus.OK,
        message:"Subscription status retrieved successfully",
        data:result
    })
})



export const subscriptionController={
    createCheckoutSession,
    handleWebhook,
    getSubscriptionStatus
}