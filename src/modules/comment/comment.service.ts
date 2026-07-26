import { CommentStatus } from "../../../generated/prisma/enums"
import { prisma } from "../../lib/prisma"
import { IcreateCommentPayload, IModerateCommentPayload, IUpdateCommentPayload } from "./comment.interface"

const createComment=async(authorId:string,payload:IcreateCommentPayload)=>{
    await prisma.post.findUniqueOrThrow({
        where:{
            id:payload.postId
        }
    })
    const comment = await prisma.comment.create({
        data:{
            ...payload,
            authorId
        }
    })
    return comment
}
const getCommentsByAuthorId=async(authorId:string)=>{
    const comments = await prisma.comment.findMany({
        where:{
            authorId
        },
        orderBy:{createdAt:'desc'},
        include:{
            post:{
                select:{
                    id:true,
                    title:true
                }
            }
        }
    })
    return comments
}
const getCommentByCommentId=async(commentId:string)=>{
    const comment = await prisma.comment.findUnique({
        where:{
            id:commentId
        },
        include:{
            post:{
                select:{
                    id:true,
                    title:true,
                    views:true
                }
            }
        }
    })
    return comment
}
const updateComment=async(commentId:string,data:IUpdateCommentPayload,authorId:string)=>{
    const commentData = await prisma.comment.findUniqueOrThrow({
        where:{
            id:commentId,
            authorId
        },
       select:{
        id:true
       }
    })
    // if(!commentData){
    //     throw new Error("You provided input is invalid");
    // }

    const comment =await prisma.comment.update({
        where:{
            id:commentId,
            authorId
        },
        data
    })

    return comment
}
const deleteComment=async(commentId:string,authorId:string)=>{
    const commentData = await prisma.comment.findUniqueOrThrow({
        where:{
            id:commentId,
            authorId
        },select:{
            id:true
        }
    })

    if(!commentData){
        throw new Error("Comment not found");
    }
    const comment=await prisma.comment.delete({
        where:{id:commentData.id}
    })

    return commentData
}
const moderateComment=async(id:string,data:IModerateCommentPayload)=>{
    const commentData = await prisma.comment.findUniqueOrThrow({
        where:{
            id:id
        },
        select:{
            id:true,
            status:true
        }
    })
  if (commentData.status === data.status) {
    throw new Error("Comment status is already set to the requested value");
}

const comment = await prisma.comment.update({
    where: {
        id
    },
    data
});

return comment;
}

export const commentService={
    createComment,
    getCommentsByAuthorId,
    getCommentByCommentId,
    updateComment,
    deleteComment,
    moderateComment
}