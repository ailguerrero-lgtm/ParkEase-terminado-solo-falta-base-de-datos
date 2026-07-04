import { Router } from "express";
import { registerEntry } from "../controllers/entry.controller";
import { validate } from "../middlewares/validate.middleware";
import { registerEntrySchema } from "../schemas/entry.schema";

export const entryRoutes = Router();

entryRoutes.post("/", validate(registerEntrySchema), registerEntry);
