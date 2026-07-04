import type { Request, Response } from "express";
import { services } from "../services";
import { asyncHandler } from "../utils/async-handler";

export const listSpaces = asyncHandler(async (_req: Request, res: Response) => {
  const spaces = await services.spaces.list();
  res.json({ success: true, data: spaces });
});
