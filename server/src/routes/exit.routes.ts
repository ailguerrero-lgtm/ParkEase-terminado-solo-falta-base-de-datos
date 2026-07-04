import { Router } from "express";
import { previewExit, registerExit } from "../controllers/exit.controller";
import { validate } from "../middlewares/validate.middleware";
import { exitPreviewSchema, registerExitSchema } from "../schemas/exit.schema";

export const exitRoutes = Router();

exitRoutes.get("/preview", validate(exitPreviewSchema), previewExit);
exitRoutes.post("/", validate(registerExitSchema), registerExit);
