import type { Request, Response } from "express";
import { services } from "../services";
import { asyncHandler } from "../utils/async-handler";

export const listPayments = asyncHandler(async (_req: Request, res: Response) => {
  const payments = await services.payments.list(res.locals.validated.query);
  res.json({ success: true, data: payments });
});

export const getPayment = asyncHandler(async (_req: Request, res: Response) => {
  const payment = await services.payments.getById(res.locals.validated.params.id);
  res.json({ success: true, data: payment });
});

export const markPaymentAsPaid = asyncHandler(async (_req: Request, res: Response) => {
  const payment = await services.payments.markAsPaid(res.locals.validated.params.id);
  res.json({ success: true, data: payment });
});
