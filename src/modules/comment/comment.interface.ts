// import { PostStatus } from "../../../generated/prisma/enums";

import { CommentStatus } from "../../../generated/prisma/client";
// import { EnumPostStatusFilter } from "../../../generated/prisma/commonInputTypes";

// export interface IcreatePostPayload{
//     title:string;
//     content: string;
//     thumbnail ?:string;
//     isFeafured ?:boolean;
//     status ?: PostStatus;
//     tags : string[];

// }

export interface IcreateCommentPayload{
    content: string;
    authorId: string;
    postId: string;
    status?: CommentStatus;
}

export interface IUpdateCommentPayload{
    content?: string;
    status?: CommentStatus;
}
export interface IModerateCommentPayload{
    status:CommentStatus
}