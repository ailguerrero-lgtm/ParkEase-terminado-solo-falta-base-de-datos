"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listSpaces = void 0;
const services_1 = require("../services");
const async_handler_1 = require("../utils/async-handler");
exports.listSpaces = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const spaces = await services_1.services.spaces.list();
    res.json({ success: true, data: spaces });
});
