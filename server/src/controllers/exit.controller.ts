import type { Request, Response } from "express";
import { services } from "../services";
import { asyncHandler } from "../utils/async-handler";

export const previewExit = asyncHandler(async (_req: Request, res: Response) => {
  const preview = await services.exits.preview(res.locals.validated.query.plate);
  res.json({ success: true, data: preview });
});

export const registerExit = asyncHandler(async (_req: Request, res: Response) => {
  const exit = await services.exits.registerExit(res.locals.validated.body.plate);
  res.status(201).json({ success: true, data: exit });
});
