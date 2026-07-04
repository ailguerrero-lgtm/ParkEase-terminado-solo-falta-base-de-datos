import { z } from "zod";

export const idParamSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive("El identificador debe ser válido."),
  }),
});

export const plateSchema = z
  .string({ required_error: "La placa es requerida." })
  .trim()
  .min(1, "La placa es requerida.")
  .transform((value) => value.toUpperCase())
  .refine((value) => /^[A-Z]{3}-\d{3}$/.test(value), "Formato inválido (ej: ABC-123).");
