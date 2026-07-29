import { Result } from './../../../generated/prisma/internal/prismaNamespace';
import  httpStatus  from 'http-status';
import { NextFunction, Request, Response } from "express"
import { catchAsync } from "../../utils/catchAsync"
import { postService } from "./post.service";
import { sendResponse } from "../../utils/sendResponse";

const createNewPost=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const id=req.user?.id;
    const payload=req.body;
    const result=await postService.createpost(payload,id as string);
    // res.status(201).json({
    //     status:"success",
    //     data:result
    // })
    sendResponse(res,{
        success:true,
        statusCode:httpStatus.CREATED,
        message:"Post created successfully",
        data:result
    })
})

const getAllPosts=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{

     const query=req.query;
    // console.log(query);

    const posts=await postService.getAllPosts(query);
    sendResponse(res,{
        success:true,
        statusCode:httpStatus.OK,
        message:"Posts retrieved successfully",
        data:posts
    })
})
const getPostStats=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
   const result=await postService.getPostStats();
   sendResponse(res,{
        success:true,
        statusCode:httpStatus.OK,
        message:"Post stats retrieved successfully",
        data:result
    })
})
const getMyPosts=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const authorId=req.user?.id;
    const posts=await postService.getMyPosts(authorId as string);
    sendResponse(res,{
        success:true,
        statusCode:httpStatus.OK,
        message:"My posts retrieved successfully",
        data:posts
    })
})
const getPostById = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { postId } = req.params;

    const result = await postService.getPostById(postId as string);

    res.status(httpStatus.OK).json({
      success: true,
      statusCode: httpStatus.OK,
      message: "Post retrieved successfully",
      data: result,
    });
  }
);

const updatePost=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const userId= req.user?.id;
    const isAdmin=req.user?.role==="ADMIN";

    const postId=req.params.postId;
    const payload=req.body;
    
    const Result=await postService.updatePost(postId as string,payload,userId as string,isAdmin);
    sendResponse(res,{
        success:true,
        statusCode:httpStatus.OK,
        message:"Post updated successfully",
        data:Result
    })
})
const deletePost=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
 const userId= req.user?.id;
    const isAdmin=req.user?.role==="ADMIN";

    const postId=req.params.postId;
    if(!postId){
        throw new Error("Post id required in params.");
    }
    
    const Result=await postService.deletePost(postId as string,userId as string,isAdmin);
    sendResponse(res,{
        success:true,
        statusCode:httpStatus.OK,
        message:"Post deleted successfully",
        data:Result
    })
})


export const postController={
   getAllPosts,
   getPostStats,
   getMyPosts,
   getPostById,
   createNewPost,
   updatePost,
   deletePost
}