import { z } from "zod";
import { vehicleStatuses, vehicleTypes } from "../types/domain";
import { plateSchema } from "./common.schema";

export const vehicleQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    status: z.enum(vehicleStatuses).optional(),
    type: z.enum(vehicleTypes).optional(),
  }),
});

export const createVehicleSchema = z.object({
  body: z.object({
    plate: plateSchema,
    type: z.preprocess(
      (value) => value === "" ? undefined : value,
      z.enum(vehicleTypes, {
        required_error: "Selecciona el tipo de vehículo.",
        invalid_type_error: "Selecciona el tipo de vehículo.",
      }),
    ),
    spaceId: z.string().trim().regex(/^[A-C]-\d{2}$/, "El espacio debe tener formato A-01.").optional(),
  }),
});

export const updateVehicleSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive("El identificador debe ser válido."),
  }),
  body: z.object({
    plate: plateSchema.optional(),
    type: z.enum(vehicleTypes).optional(),
  }).refine((value) => value.plate || value.type, "Envía al menos un campo para actualizar."),
});
