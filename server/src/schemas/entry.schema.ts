import { z } from "zod";
import { vehicleTypes } from "../types/domain";
import { plateSchema } from "./common.schema";

export const registerEntrySchema = z.object({
  body: z.object({
    plate: plateSchema,
    type: z.preprocess(
      (value) => value === "" ? undefined : value,
      z.enum(vehicleTypes, {
        required_error: "Selecciona el tipo de vehículo.",
        invalid_type_error: "Selecciona el tipo de vehículo.",
      }),
    ),
    spaceId: z
      .string()
      .trim()
      .regex(/^[A-C]-\d{2}$/, "El espacio debe tener formato A-01.")
      .optional(),
  }),
});
