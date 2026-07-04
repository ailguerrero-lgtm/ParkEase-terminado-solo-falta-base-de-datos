"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerEntry = void 0;
const services_1 = require("../services");
const async_handler_1 = require("../utils/async-handler");
exports.registerEntry = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const vehicle = await services_1.services.entries.registerEntry(res.locals.validated.body);
    res.status(201).json({ success: true, data: vehicle });
});
