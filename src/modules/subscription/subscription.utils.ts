import Stripe from "stripe";
import { stripe } from "../../lib/stripe";
import { prisma } from "../../lib/prisma";
import { SubscriptionStatus } from "../../../generated/prisma/client";


const getPeriodEnd=(payload:Stripe.Subscription)=>{
       const currentPeriodEndInSeconds =
    payload.items.data[0]?.current_period_end;

        if (!currentPeriodEndInSeconds) {
    throw new Error("Current period end not found");
}

const currentPeriodEnd = new Date(
    currentPeriodEndInSeconds * 1000
);

return currentPeriodEnd
}


const handleCheckoutCompleted=async(session:Stripe.Checkout.Session)=>{
        const userId=session.metadata?.userId
        const stripeCustomerId=session.customer as string;
        const stripeSubscriptionId=session.subscription as string;

        if(!userId||!stripeSubscriptionId||!stripeCustomerId){
           console.log("Webhook: Missing values for creating checkout session");
           return;
        }

        const stripeSubscription=await stripe.subscriptions.retrieve(stripeSubscriptionId as string);
        // console.log(stripeSubscription.items.data[0]);
        
        // const currentPeriodStart=stripeSubscription.items.data[0]?.current_period_start

    
const currentPeriodEnd=getPeriodEnd(stripeSubscription);
        await prisma.subscription.upsert({
            where: {
                 stripeSubscriptionId
                },
            
            create: {
                userId,
                stripeCustomerId,
                stripeSubscriptionId,
                status:"ACTIVE",
                currentPeriodEnd
            },
            update: { 
                currentPeriodEnd,
                stripeSubscriptionId,
                status:"ACTIVE"
                
            }
        })

    //Occurs when a checkout session has been successfully completed.
    //  const paymentObject= event.data.object;
   
}


const handleChangeSubscription=async(payload:Stripe.Subscription)=>{
    const stripeSubscriptionId=payload.id;

    const status=(payload.status==="active"||payload.status==="trialing") ? SubscriptionStatus.ACTIVE:
    payload.status==="canceled"? SubscriptionStatus.CANCELED:SubscriptionStatus.EXPIRED;

    const currentPeriodEnd=getPeriodEnd(payload)

    const isSubscriptionExist=await prisma.subscription.findUnique({
        where:{
            stripeSubscriptionId
        }
    })
    if(!isSubscriptionExist){
        console.log(`Subscription not found for subscriptionId: ${stripeSubscriptionId}`);
        return ;
    }
    await prisma.subscription.update({
        where:{
            stripeSubscriptionId
        },
        data:{
            status,
            currentPeriodEnd
        }
    })
}


export const subscriptionUtils={
    getPeriodEnd,
    handleCheckoutCompleted,
    handleChangeSubscription
}