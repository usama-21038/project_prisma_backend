import { PostStatus } from "../../../generated/prisma/enums";
import { PostWhereInput } from "../../../generated/prisma/models";

export interface IcreatePostPayload{
    title:string;
    content: string;
    thumbnail ?:string;
    isFeafured ?:boolean;
    isPremium?:boolean;
    status ?: PostStatus;
    tags : string[];

}

export interface IUpdatePostPayload{
    title ?: string;
    content ?: string;
    thumbnail ?: string;
    isFeatured ?: boolean;
    status ?: PostStatus;
    tags ?: string[];
}

//model er modde j field gola ase saita PostWhereInput use er maddome amra , tai aie model er field gola likha lagbe na
export interface IPostQuery extends PostWhereInput{
    //post model er fields
    // title?: string;
    // content?: string;
    
    searchTerm?:string;
    page?:string;
    limit?:string;
    sortOrder?:string;
    sortBy?:string;
}