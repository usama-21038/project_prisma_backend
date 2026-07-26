import  httpsStatus  from 'http-status';
import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { commentService } from "./comment.service";
import { sendResponse } from "../../utils/sendResponse";
import { CommentStatus } from '../../../generated/prisma/enums';


const createComment=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const authorId=req.user?.id as string;
    console.log(req.body);
    const result=await commentService.createComment(authorId,req.body)
    sendResponse(res,{
        success:true,
        statusCode:httpsStatus.CREATED,
        message:"Comment created successfully",
        data:result
    })
})
const getCommentsByAuthorId=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const {authorId} = req.params;
    const result=await commentService.getCommentsByAuthorId(authorId as string)
    sendResponse(res,{
        success:true,
        statusCode:httpsStatus.OK,
        message:"Comments retrieved successfully",
        data:result
    })
})
const getCommentById=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const {commentId} = req.params;
    const result=await commentService.getCommentByCommentId(commentId as string)
    sendResponse(res,{
        success:true,
        statusCode:httpsStatus.OK,
        message:"Comment retrieved successfully",
        data:result
    })
})
const updateComment=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const {commentId} = req.params;
    const authorId=req.user?.id as string;
    const payload=req.body;
    const result=await commentService.updateComment(commentId as string,payload,authorId)
    sendResponse(res,{
        success:true,
        statusCode:httpsStatus.OK,
        message:"Comment updated successfully",
        data:result
    })
})
const deleteComment=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const {commentId} = req.params;
    const authorId=req.user?.id as string;
    const result=await commentService.deleteComment(commentId as string,authorId)
    sendResponse(res,{
        success:true,
        statusCode:httpsStatus.OK,
        message:"Comment deleted successfully",
        data:result
    })
})
const moderateComment = catchAsync(
    async (req: Request, res: Response,next:NextFunction) => {

        const { commentId } = req.params;
        const { status } = req.body;

        const result = await commentService.moderateComment(
            commentId as string,
            {
                status: status as CommentStatus
            }
        );

        sendResponse(res, {
            success: true,
            statusCode: httpsStatus.OK,
            message: "Comment moderated successfully",
            data: result
        });
    }
);


export const commentController={
createComment,
getCommentsByAuthorId,
getCommentById,
updateComment,
deleteComment,
moderateComment

}