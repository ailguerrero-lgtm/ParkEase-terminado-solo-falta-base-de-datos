import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { AuthUser } from "../types/domain";
import { AppError } from "../utils/app-error";
import { verifyPassword } from "../utils/password";
import type { ParkingRepository } from "../repositories/parking.repository";

function sanitizeUser(user: {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "Administrador";
}): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}

export class AuthService {
  constructor(private readonly repository: ParkingRepository) {}

  async login(email: string, password: string) {
    const admin = await this.repository.findAdminByEmail(email);

    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      throw new AppError(401, "Credenciales inválidas.");
    }

    const user = sanitizeUser(admin);
    const options: SignOptions = { expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"] };
    const token = jwt.sign(
      { email: user.email, role: user.role },
      env.jwtSecret,
      { ...options, subject: String(user.id) },
    );

    return { token, user };
  }

  async getUserById(id: number) {
    const admin = await this.repository.findAdminById(id);
    if (!admin) throw new AppError(401, "Sesión inválida.");
    return sanitizeUser(admin);
  }
}
