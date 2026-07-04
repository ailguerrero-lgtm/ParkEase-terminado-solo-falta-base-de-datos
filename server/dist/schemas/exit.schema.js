"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerExitSchema = exports.exitPreviewSchema = void 0;
const zod_1 = require("zod");
const common_schema_1 = require("./common.schema");
exports.exitPreviewSchema = zod_1.z.object({
    query: zod_1.z.object({
        plate: common_schema_1.plateSchema,
    }),
});
exports.registerExitSchema = zod_1.z.object({
    body: zod_1.z.object({
        plate: common_schema_1.plateSchema,
    }),
});
