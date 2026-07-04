import { env } from "../config/env";
import type { ParkingRepository } from "../repositories/parking.repository";
import { AppError } from "../utils/app-error";
import { calculateAmount, calculateDuration, now, toDateString, toTimeString } from "../utils/time";

export class ExitService {
  constructor(private readonly repository: ParkingRepository) {}

  async preview(plate: string) {
    const vehicle = await this.repository.findActiveVehicleByPlate(plate.toUpperCase());
    if (!vehicle) throw new AppError(404, "No se encontró ningún vehículo activo con esa placa.");

    const exitDate = now();
    const duration = calculateDuration(vehicle.entryAt, exitDate.toISOString());
    const amount = calculateAmount(duration.minutes, env.hourlyRate);

    return {
      vehicle,
      exitTime: toTimeString(exitDate),
      exitAt: exitDate.toISOString(),
      duration: duration.label,
      durationMinutes: duration.minutes,
      amount,
    };
  }

  async registerExit(plate: string) {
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
      date: toDateString(new Date(exitAt)),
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
