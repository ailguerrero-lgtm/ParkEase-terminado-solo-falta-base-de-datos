import type { Request, Response } from "express";
import { services } from "../services";
import { asyncHandler } from "../utils/async-handler";

export const login = asyncHandler(async (_req: Request, res: Response) => {
  const { email, password } = res.locals.validated.body;
  const session = await services.auth.login(email, password);
  res.json({ success: true, data: session });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  res.json({ success: true, data: req.user });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.json({ success: true, message: "Sesión cerrada correctamente." });
});
