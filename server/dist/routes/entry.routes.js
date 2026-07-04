"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.entryRoutes = void 0;
const express_1 = require("express");
const entry_controller_1 = require("../controllers/entry.controller");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const entry_schema_1 = require("../schemas/entry.schema");
exports.entryRoutes = (0, express_1.Router)();
exports.entryRoutes.post("/", (0, validate_middleware_1.validate)(entry_schema_1.registerEntrySchema), entry_controller_1.registerEntry);
