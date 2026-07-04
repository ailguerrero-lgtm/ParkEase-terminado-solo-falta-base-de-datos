import type { Request, Response } from "express";
import { services } from "../services";
import { asyncHandler } from "../utils/async-handler";

export const getDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const dashboard = await services.dashboard.getDashboard();
  res.json({ success: true, data: dashboard });
});
