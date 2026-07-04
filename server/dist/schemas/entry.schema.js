"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerEntrySchema = void 0;
const zod_1 = require("zod");
const domain_1 = require("../types/domain");
const common_schema_1 = require("./common.schema");
exports.registerEntrySchema = zod_1.z.object({
    body: zod_1.z.object({
        plate: common_schema_1.plateSchema,
        type: zod_1.z.preprocess((value) => value === "" ? undefined : value, zod_1.z.enum(domain_1.vehicleTypes, {
            required_error: "Selecciona el tipo de vehículo.",
            invalid_type_error: "Selecciona el tipo de vehículo.",
        })),
        spaceId: zod_1.z
            .string()
            .trim()
            .regex(/^[A-C]-\d{2}$/, "El espacio debe tener formato A-01.")
            .optional(),
    }),
});
