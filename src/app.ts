import express, { Application, NextFunction, Request, Response } from "express";
import cors from "cors";
import config from "./config";
import cookieParser from "cookie-parser";
import { userRouter } from "./modules/users/user.route";
import { authRoutes } from "./modules/auth/auth.route";
import { postsRouter } from "./modules/post/post.route";
import { commentRouter } from "./modules/comment/comment.route";
import { notFound } from "./middlewares/notFound";


const app: Application=express();

// middleware add
app.use(cors({
    origin:config.app_url,
    credentials:true
}))
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get('/',  (req:Request,res:Response)=>{
    // const user  =await prisma.user.findMany()
    // console.log(user)
    res.send("Hello World!")
})


// create user api
// app.post()
app.use("/api/users",userRouter);
app.use("/api/auth", authRoutes);
app.use("/api/posts", postsRouter);
app.use("/api/comments", commentRouter);



// app.use((req:Request,res:Response)=>{
//     res.status(404).json({
//         message: "Route not found",
//         path:req.originalUrl,
//         date:Date()
//     })
// })
app.use(notFound);

// error handling function jodi first peramitter error thake
// app.use((err,req:Request,res:Response,next:NextFunction)=>{

// })



export default app;