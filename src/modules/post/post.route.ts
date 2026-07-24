// import { Router } from "express";
// import { authController } from "./auth.controller";
// import { userController } from "../users/user.controller";

import { Router } from "express"
import { postController } from "./post.controller"
import { Role } from "../../../generated/prisma/enums"
import { auth } from "../../middlewares/auth"


// const router=Router();

// router.post("/login", authController.loginUser);

const router=Router()

router.post("/",auth(Role.USER,Role.ADMIN,Role.AUTHOR),postController.createNewPost);

router.get("/",postController.getAllPosts);

router.get("/stats",auth(Role.ADMIN),postController.getPostStats)

router.get("/my-posts",auth(Role.USER,Role.ADMIN,Role.AUTHOR),postController.getMyPosts)

router.get("/:postId",auth(Role.USER,Role.ADMIN,Role.AUTHOR),postController.getPostById)

router.patch("/:postId",auth(Role.USER,Role.ADMIN,Role.AUTHOR),postController.updatePost)

router.delete("/:postId",auth(Role.USER,Role.ADMIN,Role.AUTHOR),postController.deletePost)


export const postsRouter=router;