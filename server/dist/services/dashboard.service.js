"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const env_1 = require("../config/env");
const time_1 = require("../utils/time");
class DashboardService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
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
        const today = (0, time_1.toDateString)(new Date());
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
                hourlyRate: env_1.env.hourlyRate,
                occupancyPercentage: spaces.length ? Math.round((occupiedSpaces / spaces.length) * 100) : 0,
            },
            weeklyIncome,
            recentActivity,
        };
    }
}
exports.DashboardService = DashboardService;
