"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboard = void 0;
const services_1 = require("../services");
const async_handler_1 = require("../utils/async-handler");
exports.getDashboard = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const dashboard = await services_1.services.dashboard.getDashboard();
    res.json({ success: true, data: dashboard });
});
