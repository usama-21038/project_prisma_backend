
import express, { Application, Request, Response } from "express";
import cors from "cors";
import config from "./config";
import cookieParser from "cookie-parser";
// import { prisma } from "./lib/prisma";
import httpsStatus from "http-status";
import { prisma } from "./lib/prisma";
import bcrypt from "bcryptjs";
import { userRouter } from "./modules/users/user.route";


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
app.use("/api/users",userRouter)




export default app;