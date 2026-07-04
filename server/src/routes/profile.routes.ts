import { Router } from "express";
import { changePassword, getProfile, updateProfile } from "../controllers/profile.controller";
import { validate } from "../middlewares/validate.middleware";
import { changePasswordSchema, updateProfileSchema } from "../schemas/profile.schema";

export const profileRoutes = Router();

profileRoutes.get("/", getProfile);
profileRoutes.patch("/", validate(updateProfileSchema), updateProfile);
profileRoutes.patch("/password", validate(changePasswordSchema), changePassword);
