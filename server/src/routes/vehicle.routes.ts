import { Router } from "express";
import {
  createVehicle,
  deleteVehicle,
  getVehicle,
  listVehicles,
  updateVehicle,
} from "../controllers/vehicle.controller";
import { validate } from "../middlewares/validate.middleware";
import { idParamSchema } from "../schemas/common.schema";
import { createVehicleSchema, updateVehicleSchema, vehicleQuerySchema } from "../schemas/vehicle.schema";

export const vehicleRoutes = Router();

vehicleRoutes.get("/", validate(vehicleQuerySchema), listVehicles);
vehicleRoutes.post("/", validate(createVehicleSchema), createVehicle);
vehicleRoutes.get("/:id", validate(idParamSchema), getVehicle);
vehicleRoutes.patch("/:id", validate(updateVehicleSchema), updateVehicle);
vehicleRoutes.delete("/:id", validate(idParamSchema), deleteVehicle);
