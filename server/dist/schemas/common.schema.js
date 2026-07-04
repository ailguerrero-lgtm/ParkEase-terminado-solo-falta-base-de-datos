"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.plateSchema = exports.idParamSchema = void 0;
const zod_1 = require("zod");
exports.idParamSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.coerce.number().int().positive("El identificador debe ser válido."),
    }),
});
exports.plateSchema = zod_1.z
    .string({ required_error: "La placa es requerida." })
    .trim()
    .min(1, "La placa es requerida.")
    .transform((value) => value.toUpperCase())
    .refine((value) => /^[A-Z]{3}-\d{3}$/.test(value), "Formato inválido (ej: ABC-123).");
