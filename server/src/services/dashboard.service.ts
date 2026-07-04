import { env } from "../config/env";
import type { ParkingRepository } from "../repositories/parking.repository";
import { toDateString } from "../utils/time";

export class DashboardService {
  constructor(private readonly repository: ParkingRepository) {}

  async getDashboard() {
    const [vehicles, spaces, payments, recentActivity, weeklyIncome] = await Promise.all([
      this.repository.listVehicles(),
      this.repository.listSpaces(),
      this.repository.listPayments(),
      this.repository.listActivities(5),
      this.repository.listWeeklyIncome(),
    ]);

    const activeVehicles = vehicles.filter((vehicle) => vehicle.status === "Activo");
    const occupiedSpaces = spaces.filter((space) => space.occupied).length;
    const availableSpaces = spaces.length - occupiedSpaces;
    const today = toDateString(new Date());
    const todayIncome = payments
      .filter((payment) => payment.date === today && payment.status === "Pagado")
      .reduce((total, payment) => total + payment.amount, 0);
    const todayEntries = vehicles.filter((vehicle) => vehicle.entryAt.startsWith(today)).length;

    return {
      summary: {
        vehiclesInside: activeVehicles.length,
        totalSpaces: spaces.length,
        occupiedSpaces,
        availableSpaces,
        todayIncome,
        todayEntries,
        hourlyRate: env.hourlyRate,
        occupancyPercentage: spaces.length ? Math.round((occupiedSpaces / spaces.length) * 100) : 0,
      },
      weeklyIncome,
      recentActivity,
    };
  }
}
