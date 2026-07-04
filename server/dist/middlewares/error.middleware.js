"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFound = notFound;
exports.errorHandler = errorHandler;
const app_error_1 = require("../utils/app-error");
const env_1 = require("../config/env");
function notFound(req, _res, next) {
    next(new app_error_1.AppError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
}
function errorHandler(error, _req, res, _next) {
    const appError = error instanceof app_error_1.AppError
        ? error
        : new app_error_1.AppError(500, "Ocurrió un error inesperado.");
    if (env_1.env.nodeEnv !== "test" && appError.statusCode >= 500) {
        console.error(error);
    }
    res.status(appError.statusCode).json({
        success: false,
        message: appError.message,
        details: appError.details,
    });
}
