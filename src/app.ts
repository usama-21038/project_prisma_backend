import express, { Application, NextFunction, Request, Response } from "express";
import cors from "cors";
import config from "./config";
import cookieParser from "cookie-parser";
import { userRouter } from "./modules/users/user.route";
import { authRoutes } from "./modules/auth/auth.route";
import { postsRouter } from "./modules/post/post.route";
import { commentRouter } from "./modules/comment/comment.route";
import { notFound } from "./middlewares/notFound";
import { subscriptionRoutes } from "./modules/subscription/subscription.route";
import { stripe } from "./lib/stripe";
import { error } from "console";
import { premiumRoutes} from "./modules/premium/premium.route";


const app: Application=express();

// middleware add
app.use(cors({
    origin:config.app_url,
    credentials:true
}))

const endpointSecret = config.stripe_webhook_secret;

// app.post("/api/subscription/webhook",express.raw({type:'application/json'}),(request,response)=>{
//      let event = request.body;
//      console.log(event,"stripe request body")
//      console.log(request.headers['stripe request headers']!)
//   // Only verify the event if you have an endpoint secret defined.
//   // Otherwise use the basic event deserialized with JSON.parse
//   if (endpointSecret) {
//     // Get the signature sent by Stripe
//     const signature = request.headers['stripe-signature']!;
//     try {
//         //convertion event buffer to a valid object
//       event = stripe.webhooks.constructEvent(
//         request.body,
//         signature,
//         endpointSecret
//       );
//     } catch (err:any) {
//       console.log(`⚠️  Webhook signature verification failed.`, err.message);
//       return response.status(400).json({
//         message:err.message
//       });
//     }
//   }

//   // Handle the event
//   switch (event.type) {
//     case 'payment_intent.succeeded':
//       const paymentIntent = event.data.object;
//       console.log(`PaymentIntent for ${paymentIntent.amount} was successful!`);
//       // Then define and call a method to handle the successful payment intent.
//       // handlePaymentIntentSucceeded(paymentIntent);
//       break;
//     case 'payment_method.attached':
//       const paymentMethod = event.data.object;
//       // Then define and call a method to handle the successful attachment of a PaymentMethod.
//       // handlePaymentMethodAttached(paymentMethod);
//       break;
//     default:
//       // Unexpected event type
//       console.log(`Unhandled event type ${event.type}.`);
//   }

//   // Return a 200 response to acknowledge receipt of the event
//   response.send();
// })

app.use("/api/subscription/webhook",express.raw({type:'application/json'}))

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
app.use("/api/subscription", subscriptionRoutes);
app.use("/api/premium", premiumRoutes);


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