"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExitService = void 0;
const env_1 = require("../config/env");
const app_error_1 = require("../utils/app-error");
const time_1 = require("../utils/time");
class ExitService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    async preview(plate) {
        const vehicle = await this.repository.findActiveVehicleByPlate(plate.toUpperCase());
        if (!vehicle)
            throw new app_error_1.AppError(404, "No se encontró ningún vehículo activo con esa placa.");
        const exitDate = (0, time_1.now)();
        const duration = (0, time_1.calculateDuration)(vehicle.entryAt, exitDate.toISOString());
        const amount = (0, time_1.calculateAmount)(duration.minutes, env_1.env.hourlyRate);
        return {
            vehicle,
            exitTime: (0, time_1.toTimeString)(exitDate),
            exitAt: exitDate.toISOString(),
            duration: duration.label,
            durationMinutes: duration.minutes,
            amount,
        };
    }
    async registerExit(plate) {
        const exitPreview = await this.preview(plate);
        const { vehicle, exitAt, exitTime, duration, durationMinutes, amount } = exitPreview;
        const updatedVehicle = await this.repository.updateVehicle(vehicle.id, {
            status: "Salió",
            exitTime,
            exitAt,
        });
        await this.repository.updateSpace(vehicle.spaceId, { occupied: false, vehiclePlate: undefined });
        const payment = await this.repository.createPayment({
            plate: vehicle.plate,
            entryTime: vehicle.entryTime,
            exitTime,
            entryAt: vehicle.entryAt,
            exitAt,
            duration,
            durationMinutes,
            amount,
            date: (0, time_1.toDateString)(new Date(exitAt)),
            status: "Pendiente",
        });
        await this.repository.createActivity({
            time: exitTime,
            action: "Salida",
            plate: vehicle.plate,
            space: vehicle.spaceId,
            createdAt: exitAt,
        });
        return { vehicle: updatedVehicle, payment };
    }
}
exports.ExitService = ExitService;
