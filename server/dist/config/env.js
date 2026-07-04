"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
exports.env = {
    nodeEnv: process.env.NODE_ENV ?? "development",
    port: Number(process.env.PORT ?? 4000),
    corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
    jwtSecret: process.env.JWT_SECRET ?? "parkease_dev_secret_change_me",
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "8h",
    adminEmail: process.env.ADMIN_EMAIL ?? "admin@parkease.co",
    adminPassword: process.env.ADMIN_PASSWORD ?? "admin1234",
    adminName: process.env.ADMIN_NAME ?? "Carlos Administrador",
    adminPhone: process.env.ADMIN_PHONE ?? "+57 300 123 4567",
    hourlyRate: Number(process.env.PARKING_HOURLY_RATE ?? 2000),
};
