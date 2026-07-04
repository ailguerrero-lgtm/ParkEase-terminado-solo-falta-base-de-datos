import type { Request, Response } from "express";
import { services } from "../services";
import { asyncHandler } from "../utils/async-handler";

export const listVehicles = asyncHandler(async (_req: Request, res: Response) => {
  const vehicles = await services.vehicles.list(res.locals.validated.query);
  res.json({ success: true, data: vehicles });
});

export const getVehicle = asyncHandler(async (_req: Request, res: Response) => {
  const vehicle = await services.vehicles.getById(res.locals.validated.params.id);
  res.json({ success: true, data: vehicle });
});

export const createVehicle = asyncHandler(async (_req: Request, res: Response) => {
  const vehicle = await services.vehicles.create(res.locals.validated.body);
  res.status(201).json({ success: true, data: vehicle });
});

export const updateVehicle = asyncHandler(async (_req: Request, res: Response) => {
  const vehicle = await services.vehicles.update(
    res.locals.validated.params.id,
    res.locals.validated.body,
  );
  res.json({ success: true, data: vehicle });
});

export const deleteVehicle = asyncHandler(async (_req: Request, res: Response) => {
  await services.vehicles.delete(res.locals.validated.params.id);
  res.json({ success: true, message: "Vehículo eliminado correctamente." });
});
