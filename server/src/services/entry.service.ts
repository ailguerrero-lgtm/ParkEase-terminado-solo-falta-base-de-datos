import type { VehicleType } from "../types/domain";
import { VehicleService } from "./vehicle.service";

export class EntryService {
  constructor(private readonly vehicleService: VehicleService) {}

  async registerEntry(payload: { plate: string; type: VehicleType; spaceId?: string }) {
    return this.vehicleService.create(payload);
  }
}
