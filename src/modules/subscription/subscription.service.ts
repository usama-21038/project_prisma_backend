
import { Stripe } from "stripe";
import config from "../../config"
import { prisma } from "../../lib/prisma"
import { stripe } from "../../lib/stripe"
import { SubscriptionStatus } from "../../../generated/prisma/enums";
import { subscriptionUtils } from "./subscription.utils";




const createCheckoutSection=async(userId:string)=>{
    const transactionResult=await prisma.$transaction(async(tx)=>{
        const user=await tx.user.findFirstOrThrow({
            where:{
                id:userId
            },
            include:{
                subscription:true
            }
        })
        // old subscriber
        let stripeCustomerId=user.subscription?.stripeCustomerId;
       if(!stripeCustomerId){
        // new suscriber
         const customer=await stripe.customers.create({
            email:user.email,
            name:user.name,
            metadata:{userId:user.id}
        })
        stripeCustomerId=customer.id;
       }
// checkout session
       const session=await stripe.checkout.sessions.create({
        line_items:[{
            price:config.stripe_product_price_id,
            quantity:1
        }],
        mode:"subscription",
        customer: stripeCustomerId,
        payment_method_types:["card"],
        success_url:`${config.app_url}/premium/success=true`,
        cancel_url:`${config.app_url}/payment?success=false`,
        metadata:{userId:user.id}
       })

       return session.url



    });
    return {
        paymentUrl:transactionResult
    }
}



//for webhook
const handleWebhook=async(payload:Buffer, signature:string)=>{
  const endpointSecret=config.stripe_webhook_secret
    const  event = stripe.webhooks.constructEvent(
    payload,
    signature,
    endpointSecret
  );
  switch (event.type) {
    case 'checkout.session.completed':
       await subscriptionUtils.handleCheckoutCompleted(event.data.object);
      break;
    case 'customer.subscription.updated':
    //   const paymentObject = event.data.object;
    //Occurs whenever a subscription changes(e.g. switching from one plan to another , or changing the status from trial to active)

     await subscriptionUtils.handleChangeSubscription(event.data.object)
    /* 
    To test this run this command in terminal
    stripe subscriptions cancel sub_1PsYourSubIdHere (pest existing subscribed sub id )
    */
      break;
      case 'customer.subscription.deleted':
      //Occurs whenever a customer's subscription ends  
        await subscriptionUtils.handleChangeSubscription(event.data.object)
      break;
    default:
      // Unexpected event type
      console.log(`No event matched. Unhandled event type ${event.type}.`);
      break;
  }
}




const getSubscriptionStatus=async(userId:string)=>{
  const isSubscriptionExist=await prisma.subscription.findFirstOrThrow({
    where:{
      userId
    }
  });
  const idActive=isSubscriptionExist.status==="ACTIVE" && isSubscriptionExist.currentPeriodEnd && new Date(isSubscriptionExist.currentPeriodEnd) > new Date();
  
  return {
    status:isSubscriptionExist.status,
    isSubscribe:idActive,
    currentPeriodEnd:isSubscriptionExist.currentPeriodEnd
  };
}

export const subscriptionServices={ 
  createCheckoutSection,
  handleWebhook,

  getSubscriptionStatus
}