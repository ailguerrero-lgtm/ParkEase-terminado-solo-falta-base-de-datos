"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const services_1 = require("../services");
const app_error_1 = require("../utils/app-error");
async function authenticate(req, _res, next) {
    try {
        const header = req.headers.authorization;
        const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
        if (!token)
            throw new app_error_1.AppError(401, "Token de autenticación requerido.");
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.jwtSecret);
        req.user = await services_1.services.auth.getUserById(Number(decoded.sub));
        next();
    }
    catch (error) {
        if (error instanceof app_error_1.AppError)
            next(error);
        else
            next(new app_error_1.AppError(401, "Token inválido o expirado."));
    }
}
