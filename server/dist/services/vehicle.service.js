"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VehicleService = void 0;
const app_error_1 = require("../utils/app-error");
const time_1 = require("../utils/time");
class VehicleService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    async list(filters) {
        return this.repository.listVehicles(filters);
    }
    async getById(id) {
        const vehicle = await this.repository.findVehicleById(id);
        if (!vehicle)
            throw new app_error_1.AppError(404, "Vehículo no encontrado.");
        return vehicle;
    }
    async create(payload) {
        const plate = payload.plate.toUpperCase();
        const existing = await this.repository.findActiveVehicleByPlate(plate);
        if (existing)
            throw new app_error_1.AppError(409, `El vehículo ${plate} ya está dentro del parqueadero.`);
        const space = payload.spaceId
            ? await this.repository.findSpaceById(payload.spaceId)
            : await this.repository.findFirstAvailableSpace();
        if (!space)
            throw new app_error_1.AppError(409, "No hay espacios disponibles.");
        if (space.occupied)
            throw new app_error_1.AppError(409, `El espacio ${space.id} ya está ocupado.`);
        const currentDate = (0, time_1.now)();
        const vehicle = await this.repository.createVehicle({
            plate,
            type: payload.type,
            entryTime: (0, time_1.toTimeString)(currentDate),
            entryAt: currentDate.toISOString(),
            status: "Activo",
            spaceId: space.id,
        });
        await this.repository.updateSpace(space.id, { occupied: true, vehiclePlate: plate });
        await this.repository.createActivity({
            time: vehicle.entryTime,
            action: "Entrada",
            plate,
            space: space.id,
            createdAt: vehicle.entryAt,
        });
        return vehicle;
    }
    async update(id, payload) {
        const vehicle = await this.getById(id);
        const nextPlate = payload.plate?.toUpperCase();
        if (nextPlate && nextPlate !== vehicle.plate) {
            const existing = await this.repository.findActiveVehicleByPlate(nextPlate);
            if (existing && existing.id !== id) {
                throw new app_error_1.AppError(409, `El vehículo ${nextPlate} ya está dentro del parqueadero.`);
            }
        }
        const updated = await this.repository.updateVehicle(id, {
            plate: nextPlate ?? vehicle.plate,
            type: payload.type ?? vehicle.type,
        });
        if (!updated)
            throw new app_error_1.AppError(404, "Vehículo no encontrado.");
        if (vehicle.status === "Activo" && nextPlate && nextPlate !== vehicle.plate) {
            await this.repository.updateSpace(vehicle.spaceId, { vehiclePlate: nextPlate });
        }
        return updated;
    }
    async delete(id) {
        const vehicle = await this.getById(id);
        if (vehicle.status === "Activo") {
            await this.repository.updateSpace(vehicle.spaceId, { occupied: false, vehiclePlate: undefined });
        }
        const deleted = await this.repository.deleteVehicle(id);
        if (!deleted)
            throw new app_error_1.AppError(404, "Vehículo no encontrado.");
        return deleted;
    }
}
exports.VehicleService = VehicleService;
