"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.services = void 0;
const repositories_1 = require("../repositories");
const auth_service_1 = require("./auth.service");
const dashboard_service_1 = require("./dashboard.service");
const entry_service_1 = require("./entry.service");
const exit_service_1 = require("./exit.service");
const payment_service_1 = require("./payment.service");
const profile_service_1 = require("./profile.service");
const space_service_1 = require("./space.service");
const vehicle_service_1 = require("./vehicle.service");
const vehicleService = new vehicle_service_1.VehicleService(repositories_1.parkingRepository);
exports.services = {
    auth: new auth_service_1.AuthService(repositories_1.parkingRepository),
    dashboard: new dashboard_service_1.DashboardService(repositories_1.parkingRepository),
    vehicles: vehicleService,
    entries: new entry_service_1.EntryService(vehicleService),
    exits: new exit_service_1.ExitService(repositories_1.parkingRepository),
    spaces: new space_service_1.SpaceService(repositories_1.parkingRepository),
    payments: new payment_service_1.PaymentService(repositories_1.parkingRepository),
    profile: new profile_service_1.ProfileService(repositories_1.parkingRepository),
};
