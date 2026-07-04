import { z } from "zod";

export const updateProfileSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: "El nombre es requerido." })
      .trim()
      .min(3, "El nombre debe tener al menos 3 caracteres."),
    email: z
      .string({ required_error: "El correo electrónico es requerido." })
      .trim()
      .email("Ingresa un correo electrónico válido."),
    phone: z
      .string({ required_error: "El teléfono es requerido." })
      .trim()
      .min(7, "El teléfono debe tener al menos 7 caracteres."),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z
      .string({ required_error: "Ingresa tu contraseña actual." })
      .min(1, "Ingresa tu contraseña actual."),
    newPassword: z
      .string({ required_error: "La nueva contraseña es requerida." })
      .min(6, "La nueva contraseña debe tener al menos 6 caracteres."),
    confirmPassword: z.string({ required_error: "Confirma la nueva contraseña." }),
  }).refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden.",
  }),
});
