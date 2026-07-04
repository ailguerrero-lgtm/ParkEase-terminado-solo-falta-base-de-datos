"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateVehicleSchema = exports.createVehicleSchema = exports.vehicleQuerySchema = void 0;
const zod_1 = require("zod");
const domain_1 = require("../types/domain");
const common_schema_1 = require("./common.schema");
exports.vehicleQuerySchema = zod_1.z.object({
    query: zod_1.z.object({
        search: zod_1.z.string().trim().optional(),
        status: zod_1.z.enum(domain_1.vehicleStatuses).optional(),
        type: zod_1.z.enum(domain_1.vehicleTypes).optional(),
    }),
});
exports.createVehicleSchema = zod_1.z.object({
    body: zod_1.z.object({
        plate: common_schema_1.plateSchema,
        type: zod_1.z.preprocess((value) => value === "" ? undefined : value, zod_1.z.enum(domain_1.vehicleTypes, {
            required_error: "Selecciona el tipo de vehículo.",
            invalid_type_error: "Selecciona el tipo de vehículo.",
        })),
        spaceId: zod_1.z.string().trim().regex(/^[A-C]-\d{2}$/, "El espacio debe tener formato A-01.").optional(),
    }),
});
exports.updateVehicleSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.coerce.number().int().positive("El identificador debe ser válido."),
    }),
    body: zod_1.z.object({
        plate: common_schema_1.plateSchema.optional(),
        type: zod_1.z.enum(domain_1.vehicleTypes).optional(),
    }).refine((value) => value.plate || value.type, "Envía al menos un campo para actualizar."),
});
