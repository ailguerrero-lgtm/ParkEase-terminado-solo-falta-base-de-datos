import { parkingRepository } from "../repositories";
import { AuthService } from "./auth.service";
import { DashboardService } from "./dashboard.service";
import { EntryService } from "./entry.service";
import { ExitService } from "./exit.service";
import { PaymentService } from "./payment.service";
import { ProfileService } from "./profile.service";
import { SpaceService } from "./space.service";
import { VehicleService } from "./vehicle.service";

const vehicleService = new VehicleService(parkingRepository);

export const services = {
  auth: new AuthService(parkingRepository),
  dashboard: new DashboardService(parkingRepository),
  vehicles: vehicleService,
  entries: new EntryService(vehicleService),
  exits: new ExitService(parkingRepository),
  spaces: new SpaceService(parkingRepository),
  payments: new PaymentService(parkingRepository),
  profile: new ProfileService(parkingRepository),
};
