import type { ParkingRepository } from "../repositories/parking.repository";

export class SpaceService {
  constructor(private readonly repository: ParkingRepository) {}

  async list() {
    return this.repository.listSpaces();
  }
}
