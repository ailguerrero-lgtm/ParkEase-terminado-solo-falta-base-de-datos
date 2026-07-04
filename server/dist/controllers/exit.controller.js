"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerExit = exports.previewExit = void 0;
const services_1 = require("../services");
const async_handler_1 = require("../utils/async-handler");
exports.previewExit = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const preview = await services_1.services.exits.preview(res.locals.validated.query.plate);
    res.json({ success: true, data: preview });
});
exports.registerExit = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const exit = await services_1.services.exits.registerExit(res.locals.validated.body.plate);
    res.status(201).json({ success: true, data: exit });
});
