import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { Role } from "../../../generated/prisma/enums";
import { commentController } from "./comment.controller";


const router=Router()
// create comment
router.post("/",auth(Role.USER,Role.ADMIN,Role.AUTHOR),commentController.createComment);
// author id diye comment k get kora
router.get("/author/:authorId",commentController.getCommentsByAuthorId);
// comment id diye get korar route
router.get("/:commentId",commentController.getCommentById);
// comment id diye comment update korar route
router.patch("/:commentId",auth(Role.USER,Role.ADMIN,Role.AUTHOR),commentController.updateComment);
// comment id diye commnet k delete korar route
router.delete("/:commentId",auth(Role.USER,Role.ADMIN,Role.AUTHOR),commentController.deleteComment);
// comment k moderate korar jonna update api(only for admin)
router.patch("/:commentId/moderate",auth(Role.ADMIN),commentController.moderateComment);


export const commentRouter=router;