"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentQuerySchema = void 0;
const zod_1 = require("zod");
const domain_1 = require("../types/domain");
exports.paymentQuerySchema = zod_1.z.object({
    query: zod_1.z.object({
        plate: zod_1.z.string().trim().optional(),
        status: zod_1.z.enum(domain_1.paymentStatuses).optional(),
    }),
});
