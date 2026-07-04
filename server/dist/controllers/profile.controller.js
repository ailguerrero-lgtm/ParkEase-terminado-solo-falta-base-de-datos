"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.changePassword = exports.updateProfile = exports.getProfile = void 0;
const services_1 = require("../services");
const app_error_1 = require("../utils/app-error");
const async_handler_1 = require("../utils/async-handler");
function getUserId(req) {
    if (!req.user)
        throw new app_error_1.AppError(401, "Sesión requerida.");
    return req.user.id;
}
exports.getProfile = (0, async_handler_1.asyncHandler)(async (req, res) => {
    const profile = await services_1.services.profile.getProfile(getUserId(req));
    res.json({ success: true, data: profile });
});
exports.updateProfile = (0, async_handler_1.asyncHandler)(async (req, res) => {
    const profile = await services_1.services.profile.updateProfile(getUserId(req), res.locals.validated.body);
    res.json({ success: true, data: profile });
});
exports.changePassword = (0, async_handler_1.asyncHandler)(async (req, res) => {
    await services_1.services.profile.changePassword(getUserId(req), res.locals.validated.body);
    res.json({ success: true, message: "Contraseña actualizada correctamente." });
});
