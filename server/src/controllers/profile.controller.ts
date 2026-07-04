import type { Request, Response } from "express";
import { services } from "../services";
import { AppError } from "../utils/app-error";
import { asyncHandler } from "../utils/async-handler";

function getUserId(req: Request) {
  if (!req.user) throw new AppError(401, "Sesión requerida.");
  return req.user.id;
}

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const profile = await services.profile.getProfile(getUserId(req));
  res.json({ success: true, data: profile });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const profile = await services.profile.updateProfile(getUserId(req), res.locals.validated.body);
  res.json({ success: true, data: profile });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  await services.profile.changePassword(getUserId(req), res.locals.validated.body);
  res.json({ success: true, message: "Contraseña actualizada correctamente." });
});
