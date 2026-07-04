import { Router } from "express";
import { getPayment, listPayments, markPaymentAsPaid } from "../controllers/payment.controller";
import { validate } from "../middlewares/validate.middleware";
import { idParamSchema } from "../schemas/common.schema";
import { paymentQuerySchema } from "../schemas/payment.schema";

export const paymentRoutes = Router();

paymentRoutes.get("/", validate(paymentQuerySchema), listPayments);
paymentRoutes.get("/:id", validate(idParamSchema), getPayment);
paymentRoutes.patch("/:id/pay", validate(idParamSchema), markPaymentAsPaid);
