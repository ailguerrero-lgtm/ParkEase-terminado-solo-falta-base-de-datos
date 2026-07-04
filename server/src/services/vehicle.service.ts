import type { VehicleType } from "../types/domain";
import type { ParkingRepository, VehicleFilters } from "../repositories/parking.repository";
import { AppError } from "../utils/app-error";
import { now, toTimeString } from "../utils/time";

export class VehicleService {
  constructor(private readonly repository: ParkingRepository) {}

  async list(filters: VehicleFilters) {
    return this.repository.listVehicles(filters);
  }

  async getById(id: number) {
    const vehicle = await this.repository.findVehicleById(id);
    if (!vehicle) throw new AppError(404, "Vehículo no encontrado.");
    return vehicle;
  }

  async create(payload: { plate: string; type: VehicleType; spaceId?: string }) {
    const plate = payload.plate.toUpperCase();
    const existing = await this.repository.findActiveVehicleByPlate(plate);
    if (existing) throw new AppError(409, `El vehículo ${plate} ya está dentro del parqueadero.`);

    const space = payload.spaceId
      ? await this.repository.findSpaceById(payload.spaceId)
      : await this.repository.findFirstAvailableSpace();

    if (!space) throw new AppError(409, "No hay espacios disponibles.");
    if (space.occupied) throw new AppError(409, `El espacio ${space.id} ya está ocupado.`);

    const currentDate = now();
    const vehicle = await this.repository.createVehicle({
      plate,
      type: payload.type,
      entryTime: toTimeString(currentDate),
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

  async update(id: number, payload: { plate?: string; type?: VehicleType }) {
    const vehicle = await this.getById(id);
    const nextPlate = payload.plate?.toUpperCase();

    if (nextPlate && nextPlate !== vehicle.plate) {
      const existing = await this.repository.findActiveVehicleByPlate(nextPlate);
      if (existing && existing.id !== id) {
        throw new AppError(409, `El vehículo ${nextPlate} ya está dentro del parqueadero.`);
      }
    }

    const updated = await this.repository.updateVehicle(id, {
      plate: nextPlate ?? vehicle.plate,
      type: payload.type ?? vehicle.type,
    });

    if (!updated) throw new AppError(404, "Vehículo no encontrado.");

    if (vehicle.status === "Activo" && nextPlate && nextPlate !== vehicle.plate) {
      await this.repository.updateSpace(vehicle.spaceId, { vehiclePlate: nextPlate });
    }

    return updated;
  }

  async delete(id: number) {
    const vehicle = await this.getById(id);

    if (vehicle.status === "Activo") {
      await this.repository.updateSpace(vehicle.spaceId, { occupied: false, vehiclePlate: undefined });
    }

    const deleted = await this.repository.deleteVehicle(id);
    if (!deleted) throw new AppError(404, "Vehículo no encontrado.");
    return deleted;
  }
}
