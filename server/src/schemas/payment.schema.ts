import { z } from "zod";
import { paymentStatuses } from "../types/domain";

export const paymentQuerySchema = z.object({
  query: z.object({
    plate: z.string().trim().optional(),
    status: z.enum(paymentStatuses).optional(),
  }),
});
