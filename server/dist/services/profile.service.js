"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProfileService = void 0;
const app_error_1 = require("../utils/app-error");
const password_1 = require("../utils/password");
class ProfileService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    async getProfile(userId) {
        const admin = await this.repository.findAdminById(userId);
        if (!admin)
            throw new app_error_1.AppError(404, "Perfil no encontrado.");
        const { passwordHash: _passwordHash, ...profile } = admin;
        return profile;
    }
    async updateProfile(userId, payload) {
        const admin = await this.repository.findAdminById(userId);
        if (!admin)
            throw new app_error_1.AppError(404, "Perfil no encontrado.");
        if (payload.email.toLowerCase() !== admin.email.toLowerCase()) {
            const existing = await this.repository.findAdminByEmail(payload.email);
            if (existing && existing.id !== userId) {
                throw new app_error_1.AppError(409, "El correo electrónico ya está en uso.");
            }
        }
        const updated = await this.repository.updateAdmin(userId, payload);
        if (!updated)
            throw new app_error_1.AppError(404, "Perfil no encontrado.");
        const { passwordHash: _passwordHash, ...profile } = updated;
        return profile;
    }
    async changePassword(userId, payload) {
        const admin = await this.repository.findAdminById(userId);
        if (!admin)
            throw new app_error_1.AppError(404, "Perfil no encontrado.");
        if (!(0, password_1.verifyPassword)(payload.currentPassword, admin.passwordHash)) {
            throw new app_error_1.AppError(400, "La contraseña actual no es correcta.");
        }
        await this.repository.updateAdminPassword(userId, (0, password_1.hashPassword)(payload.newPassword));
    }
}
exports.ProfileService = ProfileService;
