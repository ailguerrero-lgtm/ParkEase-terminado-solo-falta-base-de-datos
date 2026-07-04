import { Router } from "express";
import { listSpaces } from "../controllers/space.controller";

export const spaceRoutes = Router();

spaceRoutes.get("/", listSpaces);
