"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = void 0;
const zod_1 = require("zod");
exports.loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z
            .string({ required_error: "El correo electrónico es requerido." })
            .trim()
            .email("Ingresa un correo electrónico válido."),
        password: zod_1.z
            .string({ required_error: "La contraseña es requerida." })
            .min(4, "La contraseña debe tener al menos 4 caracteres."),
    }),
});
