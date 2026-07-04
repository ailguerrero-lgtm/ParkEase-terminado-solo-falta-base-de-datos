"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.me = exports.login = void 0;
const services_1 = require("../services");
const async_handler_1 = require("../utils/async-handler");
exports.login = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const { email, password } = res.locals.validated.body;
    const session = await services_1.services.auth.login(email, password);
    res.json({ success: true, data: session });
});
exports.me = (0, async_handler_1.asyncHandler)(async (req, res) => {
    res.json({ success: true, data: req.user });
});
exports.logout = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    res.json({ success: true, message: "Sesión cerrada correctamente." });
});
