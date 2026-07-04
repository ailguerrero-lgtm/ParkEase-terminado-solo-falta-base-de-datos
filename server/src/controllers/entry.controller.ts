import type { Request, Response } from "express";
import { services } from "../services";
import { asyncHandler } from "../utils/async-handler";

export const registerEntry = asyncHandler(async (_req: Request, res: Response) => {
  const vehicle = await services.entries.registerEntry(res.locals.validated.body);
  res.status(201).json({ success: true, data: vehicle });
});
