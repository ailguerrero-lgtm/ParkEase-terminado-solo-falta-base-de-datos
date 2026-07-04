"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.changePasswordSchema = exports.updateProfileSchema = void 0;
const zod_1 = require("zod");
exports.updateProfileSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z
            .string({ required_error: "El nombre es requerido." })
            .trim()
            .min(3, "El nombre debe tener al menos 3 caracteres."),
        email: zod_1.z
            .string({ required_error: "El correo electrónico es requerido." })
            .trim()
            .email("Ingresa un correo electrónico válido."),
        phone: zod_1.z
            .string({ required_error: "El teléfono es requerido." })
            .trim()
            .min(7, "El teléfono debe tener al menos 7 caracteres."),
    }),
});
exports.changePasswordSchema = zod_1.z.object({
    body: zod_1.z.object({
        currentPassword: zod_1.z
            .string({ required_error: "Ingresa tu contraseña actual." })
            .min(1, "Ingresa tu contraseña actual."),
        newPassword: zod_1.z
            .string({ required_error: "La nueva contraseña es requerida." })
            .min(6, "La nueva contraseña debe tener al menos 6 caracteres."),
        confirmPassword: zod_1.z.string({ required_error: "Confirma la nueva contraseña." }),
    }).refine((value) => value.newPassword === value.confirmPassword, {
        path: ["confirmPassword"],
        message: "Las contraseñas no coinciden.",
    }),
});
