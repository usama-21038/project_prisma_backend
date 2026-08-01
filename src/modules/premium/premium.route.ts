import { NextFunction, Request, Response, Router } from "express";
import { PremiumController } from "./premium.controller";
import { auth } from "../../middlewares/auth";
import { Role, SubscriptionStatus } from "../../../generated/prisma/client";
import { catchAsync } from "../../utils/catchAsync";
import { prisma } from "../../lib/prisma";
import { subscriptionGard } from "../../middlewares/premium.Gard";


const router=Router()

router.get('/',auth(Role.ADMIN,Role.AUTHOR,Role.USER),
subscriptionGard(),
PremiumController.getPremiumContent)


export const premiumRoutes=router;