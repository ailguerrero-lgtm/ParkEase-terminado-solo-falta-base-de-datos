import { z } from "zod";

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: "El correo electrónico es requerido." })
      .trim()
      .email("Ingresa un correo electrónico válido."),
    password: z
      .string({ required_error: "La contraseña es requerida." })
      .min(4, "La contraseña debe tener al menos 4 caracteres."),
  }),
});
