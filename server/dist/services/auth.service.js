"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const app_error_1 = require("../utils/app-error");
const password_1 = require("../utils/password");
function sanitizeUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
    };
}
class AuthService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    async login(email, password) {
        const admin = await this.repository.findAdminByEmail(email);
        if (!admin || !(0, password_1.verifyPassword)(password, admin.passwordHash)) {
            throw new app_error_1.AppError(401, "Credenciales inválidas.");
        }
        const user = sanitizeUser(admin);
        const options = { expiresIn: env_1.env.jwtExpiresIn };
        const token = jsonwebtoken_1.default.sign({ email: user.email, role: user.role }, env_1.env.jwtSecret, { ...options, subject: String(user.id) });
        return { token, user };
    }
    async getUserById(id) {
        const admin = await this.repository.findAdminById(id);
        if (!admin)
            throw new app_error_1.AppError(401, "Sesión inválida.");
        return sanitizeUser(admin);
    }
}
exports.AuthService = AuthService;
