import { CommentStatus, Post, PostStatus } from './../../../generated/prisma/browser';
import { prisma } from "../../lib/prisma"
import { IcreatePostPayload, IUpdatePostPayload } from "./post.interface"

const createpost = async (payload: IcreatePostPayload, userId: string) => {
    const result = await prisma.post.create({
        data: {
            ...payload,
            authorId: userId
        }
    })
    return result;
}
const getAllPosts = async () => {
    const posts = await prisma.post.findMany(
        {
            include: {
                author: {
                    omit: { password: true }
                },
                comments: true
            }
        }
    );
    return posts;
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
    ]=await Promise.all([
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