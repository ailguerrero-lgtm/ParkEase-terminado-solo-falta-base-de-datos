import type { ParkingRepository } from "../repositories/parking.repository";
import { AppError } from "../utils/app-error";
import { hashPassword, verifyPassword } from "../utils/password";

export class ProfileService {
  constructor(private readonly repository: ParkingRepository) {}

  async getProfile(userId: number) {
    const admin = await this.repository.findAdminById(userId);
    if (!admin) throw new AppError(404, "Perfil no encontrado.");
    const { passwordHash: _passwordHash, ...profile } = admin;
    return profile;
  }

  async updateProfile(userId: number, payload: { name: string; email: string; phone: string }) {
    const admin = await this.repository.findAdminById(userId);
    if (!admin) throw new AppError(404, "Perfil no encontrado.");

    if (payload.email.toLowerCase() !== admin.email.toLowerCase()) {
      const existing = await this.repository.findAdminByEmail(payload.email);
      if (existing && existing.id !== userId) {
        throw new AppError(409, "El correo electrónico ya está en uso.");
      }
    }

    const updated = await this.repository.updateAdmin(userId, payload);
    if (!updated) throw new AppError(404, "Perfil no encontrado.");
    const { passwordHash: _passwordHash, ...profile } = updated;
    return profile;
  }

  async changePassword(userId: number, payload: { currentPassword: string; newPassword: string }) {
    const admin = await this.repository.findAdminById(userId);
    if (!admin) throw new AppError(404, "Perfil no encontrado.");

    if (!verifyPassword(payload.currentPassword, admin.passwordHash)) {
      throw new AppError(400, "La contraseña actual no es correcta.");
    }

    await this.repository.updateAdminPassword(userId, hashPassword(payload.newPassword));
  }
}
