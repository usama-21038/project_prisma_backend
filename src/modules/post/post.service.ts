import { CommentStatus, Post, PostStatus } from './../../../generated/prisma/browser';
import { prisma } from "../../lib/prisma"
import { IcreatePostPayload, IPostQuery, IUpdatePostPayload } from "./post.interface"
import { PostWhereInput } from '../../../generated/prisma/models';

const createpost = async (payload: IcreatePostPayload, userId: string) => {
   const user=await prisma.user.findUniqueOrThrow({
    where:{
        id:userId
    },
    include:{
        subscription:true
    }
   })

   if(payload.isPremium && user.subscription?.status!=="ACTIVE"){

    throw new Error("You are not a premium user. So You cannot create a premium post.");

   }

    const result = await prisma.post.create({
        data: {
            ...payload,
            authorId: userId
        }
    })
    return result;
}



const getAllPosts = async (query: IPostQuery) => {
    const limit = query.limit ? Number(query.limit) : 10;
    const page = query.page ? Number(query.page) : 1;
    const skip = (page - 1) * limit;
    const sortBy = query.sortBy ? query.sortBy : "createdAt";
    const sortOrder = query.sortOrder ? query.sortOrder : "desc";

    const tags=query.tags? JSON.parse(query.tags as string):null
    const tagsArray=Array.isArray(tags)?tags:[]

    const andConditions: PostWhereInput[] = [];
    if (query.searchTerm) {
        andConditions.push({
            OR: [
                {
                    title: {
                        contains: query.searchTerm,
                        mode: "insensitive"
                    }
                },
                {
                    content: {
                        contains: query.searchTerm,
                        mode: "insensitive"
                    }
                }
            ]
        });
    }

    if (query.title) {
        andConditions.push({
            title: query.title
        });
    }
    if(query.content){
        andConditions.push({
            content:query.content
        })
    }
    if(query.authorId){
        andConditions.push({
            authorId:query.authorId
        })
    }
    if(query.isFeatured){
        andConditions.push({
            isFeatured: Boolean(query.isFeatured)
        })
    }
    if(query.tags){
        andConditions.push({
            tags:{
                hasSome:tagsArray
            }
        })
    }
    if(query.status){
        andConditions.push({
            status: query.status as PostStatus
        })
    }

    andConditions.push({
        isPremium:false
    })

    const posts = await prisma.post.findMany(
        {  
            //filtering | exact match without AND operator
            //      where:{
            //     title:"My Second Post",
            //     content:"Ronaldo"
            // },
             //filtering | exact match with AND operator
            // where: {
            //     AND: [
                    // {
                    //     title: "My Second Post"
                    // },
                    // {
                    //     content: "Ronaldo"
                    // },
            //         {
            //             tags: {
            //                 equals: [                             
            //                         "typescript",
            //                         "prisma",
            //                         "express" 
            //                 ]
            //             }
            //         }
            //     ]
            // },
            //searching or partial match
            // where:{
            //     title:{
            //         contains:"first",
            //         mode:"insensitive"
            //     },
            //     //not ideal for partial match
            //     // content:{
            //     //     contains:"Ronaldo",
            //     //     mode:"insensitive"
            //     // }
        // },
        // searching | partial search with OR operator
            // where:{
            //     OR:[
                    // {
                    //     title:{
                    //         contains:"ronaldo",
                    //         mode:"insensitive"
                    //     }
                    // },
                    // {
                    //     content:{
                    //         contains:"onaldo",
                    //         mode:"insensitive"
                    //     }
                    // }
            //     ]
            // },



            // combining search(OR operator) and filtering(AND operator)

            // where:{
            //     //filtering and searching combines
            //     AND:[
            //         {
            //             OR:[
            //                 {
            //             title:{
            //                 contains:"ronaldo",
            //                 mode:"insensitive"
            //             }
            //         },
            //         {
            //             content:{
            //                 contains:"onaldo",
            //                 mode:"insensitive"
            //             }
            //         }
            //             ]
            //         },
            //         // filtering
            //         {
                          
            //             title: "My Second Post"
            //         },
            //         {
            //             content: "Ronaldo"
            //         }
                    
            //     ]
            // },
            //Pagination with (limit or take) and skip or page
            // take:1,//FOR FIRST PAGE SKIP IS ZERO
            // skip:1,//visition page 2
            // skip:2,//visition page 3
            // skip:3,//visition page 4
            //page =4, limit/take=1 =>skip:(page-1)*limit
            // For page 4 with limit 1: skip = (4-1) * 1 = 3
            

            // sorting in ascending or descending order on specific fields
            // orderBy:{
            //     createdAt:"desc",
            //     title:"asc"
            //     // field : asc|desc
            // },


// Dynamic searching , filtering
            // where:{
                // AND:[

                //     // search
                //     query.searchTerm?{
                //         OR:[
                //             {
                //                 title:{
                //                     contains:query.searchTerm,
                //                     mode:"insensitive"
                //                 }
                //             },
                //             {
                //                 content:{
                //                     contains:query.searchTerm,
                //                     mode:"insensitive"
                //                 }
                //             }
                //         ]
            //         }:{},


            //         //title filtering
            //         query.title?{title:query.title}:{},
            //         // content filtering
            //         query.content?{content:query.content}:{},
                    
            //     ]
            // },
            where: {
                AND: andConditions
            },


// Dynamic pagination and sorting
            take:limit,
            skip:skip,
            orderBy:{
                //sortBy:sortOrder
                [sortBy]:sortOrder
            },

            include: {
                author: {
                    omit: { password: true }
                },
                comments: true
            }
        }
    );
    const totalPostCount=await prisma.post.count({
        where:{
            AND:andConditions
        }
    })
    return {
        data:posts,
        meta:{
            page:page,
            limit:limit,
            total:totalPostCount,
            totalPages:Math.ceil(totalPostCount/limit)
        }
    };
}
const getPostById = async (postId: string) => {
    const transactionResult = await prisma.$transaction(
        async (tx) => {
            // Increment view count
            await tx.post.update({
                where: {
                    id: postId,
                   
                },
                data: {
                    views: {
                        increment: 1,
                    },
                },
            });

            // Get updated post
            const post = await tx.post.findFirstOrThrow({
                where: {
                    id: postId,
                     isPremium:false
                },
                include: {
                    author: {
                        omit: {
                            password: true,
                        },
                    },
                    comments: {
                        where: {
                            status: CommentStatus.APPROVED,
                        },
                        orderBy: {
                            createdAt: "desc",
                        },
                    },
                    _count: {
                        select: {
                            comments: true,
                        },
                    },
                },
            });

            return post;
        });
    return transactionResult;

};

const updatePost = async (postId: string, payload: IUpdatePostPayload, authorId: string, isAdmin: boolean) => {
    const post = await prisma.post.findUniqueOrThrow({
        where: {
            id: postId
        }
    })
    if (!isAdmin && post.authorId !== authorId) {
        throw new Error("You are not the owner of this post.");
    }
    const result = await prisma.post.update({
        where: {
            id: postId
        },
        data: {
            ...payload
        },
        include: {
            author: {
                omit: { password: true }
            },
            comments: true
        }
    })
    return result;
}
const deletePost = async (postId: string, authorId: string, isAdmin: boolean) => {
    const post = await prisma.post.findUniqueOrThrow({
        where: {
            id: postId
        }
    });
    if (!isAdmin && post.authorId !== authorId) {
        throw new Error("You are not the owner of this post.");
    }
    const result = await prisma.post.delete({
        where: {
            id: postId
        }
    })
    return result;
}
const getPostStats = async () => {
    const transactionResult = await prisma.$transaction(
        async (tx) => {
            //   // Get the total number of posts
            //   const totalPosts = await tx.post.count();

            //   const totalPuslishedPost = await tx.post.count({
            //     where: {
            //       status: PostStatus.PUBLISHED,
            //     },
            //   });

            //   const totalDraftPosts = await tx.post.count({
            //     where: {
            //       status: PostStatus.DRAFT,
            //     },
            //   });

            //   const totalArchivedPosts = await tx.post.count({
            //     where: {
            //       status: PostStatus.ARCHIVED,
            //     },
            //   });

            //   const totalComments = await tx.comment.count();

            //   const totalApprovedComments = await tx.comment.count({
            //     where: {
            //       status: CommentStatus.APPROVED,
            //     },
            //   });

            //   const totalRejectedComments = await tx.comment.count({
            //     where: {
            //       status: CommentStatus.REJECT,
            //     },
            //   });

            //   const totalPostViewsAggregate = await tx.post.aggregate({
            //     _sum: {
            //       views: true,
            //     },
            //   });

            //   const totalPostViews = totalPostViewsAggregate._sum.views;

            //   return {
            // totalPosts,
            // totalPuslishedPost,
            // totalDraftPosts,
            // totalArchivedPosts,
            // totalComments,
            // totalApprovedComments,
            // totalRejectedComments,
            // totalPostViews,
            //   };
            const [
                totalPosts,
                totalPuslishedPost,
                totalDraftPosts,
                totalArchivedPosts,
                totalComments,
                totalApprovedComments,
                totalRejectedComments,
                totalPostViews
            ] = await Promise.all([
                await tx.post.count(),
                await tx.post.count({
                    where: {
                        status: PostStatus.PUBLISHED,
                    },
                }),
                await tx.post.count({
                    where: {
                        status: PostStatus.DRAFT,
                    },
                }),
                await tx.post.count({
                    where: {
                        status: PostStatus.ARCHIVED,
                    },
                }),
                await tx.comment.count(),
                await tx.comment.count({
                    where: {
                        status: CommentStatus.APPROVED,
                    },
                }),

                await tx.comment.count({
                    where: {
                        status: CommentStatus.REJECT,
                    },
                }),
                await tx.post.aggregate({
                    _sum: {
                        views: true,
                    },
                })

            ]);
            return {
                totalPosts,
                totalPuslishedPost,
                totalDraftPosts,
                totalArchivedPosts,
                totalComments,
                totalApprovedComments,
                totalRejectedComments,
                totalPostViews
            };
        });

    return transactionResult;
};
const getMyPosts = async (authorId: string) => {
    const posts = await prisma.post.findMany({
        where: {
            authorId: authorId
        },
        orderBy: {
            createdAt: "desc"
        },
        include: {
            comments: true,
            author: {
                omit: { password: true }
            },
            _count: {
                select: {
                    comments: true
                }
            }
        }
    });
    return posts;
}

export const postService = {
    createpost,
    getAllPosts,
    getPostById,
    updatePost,
    deletePost,
    getPostStats,
    getMyPosts
}