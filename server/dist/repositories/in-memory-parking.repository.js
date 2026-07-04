"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemoryParkingRepository = void 0;
const seed_1 = require("../data/seed");
const password_1 = require("../utils/password");
const env_1 = require("../config/env");
function clone(value) {
    return structuredClone(value);
}
class InMemoryParkingRepository {
    admins = [
        {
            ...seed_1.adminSeed,
            passwordHash: (0, password_1.hashPassword)(env_1.env.adminPassword),
        },
    ];
    vehicles = clone(seed_1.initialVehicles);
    spaces = (0, seed_1.buildInitialSpaces)();
    payments = clone(seed_1.initialPayments);
    activities = clone(seed_1.initialActivities);
    weeklyIncome = clone(seed_1.initialWeeklyIncome);
    vehicleSequence = Math.max(...this.vehicles.map((vehicle) => vehicle.id), 0);
    paymentSequence = Math.max(...this.payments.map((payment) => payment.id), 0);
    activitySequence = Math.max(...this.activities.map((activity) => activity.id), 0);
    async findAdminByEmail(email) {
        return clone(this.admins.find((admin) => admin.email.toLowerCase() === email.toLowerCase()) ?? null);
    }
    async findAdminById(id) {
        return clone(this.admins.find((admin) => admin.id === id) ?? null);
    }
    async updateAdmin(id, payload) {
        const admin = this.admins.find((item) => item.id === id);
        if (!admin)
            return null;
        Object.assign(admin, payload);
        return clone(admin);
    }
    async updateAdminPassword(id, passwordHash) {
        const admin = this.admins.find((item) => item.id === id);
        if (admin)
            admin.passwordHash = passwordHash;
    }
    async listVehicles(filters = {}) {
        const search = filters.search?.trim().toLowerCase();
        const vehicles = this.vehicles.filter((vehicle) => {
            const matchesSearch = !search
                || vehicle.plate.toLowerCase().includes(search)
                || vehicle.type.toLowerCase().includes(search)
                || vehicle.spaceId.toLowerCase().includes(search);
            const matchesStatus = !filters.status || vehicle.status === filters.status;
            const matchesType = !filters.type || vehicle.type === filters.type;
            return matchesSearch && matchesStatus && matchesType;
        });
        return clone(vehicles.sort((a, b) => b.id - a.id));
    }
    async findVehicleById(id) {
        return clone(this.vehicles.find((vehicle) => vehicle.id === id) ?? null);
    }
    async findActiveVehicleByPlate(plate) {
        return clone(this.vehicles.find((vehicle) => vehicle.plate.toLowerCase() === plate.toLowerCase() && vehicle.status === "Activo") ?? null);
    }
    async createVehicle(vehicle) {
        const created = { ...vehicle, id: this.vehicleSequence += 1 };
        this.vehicles.unshift(created);
        return clone(created);
    }
    async updateVehicle(id, payload) {
        const vehicle = this.vehicles.find((item) => item.id === id);
        if (!vehicle)
            return null;
        Object.assign(vehicle, payload);
        return clone(vehicle);
    }
    async deleteVehicle(id) {
        const index = this.vehicles.findIndex((vehicle) => vehicle.id === id);
        if (index === -1)
            return null;
        const [deleted] = this.vehicles.splice(index, 1);
        return clone(deleted);
    }
    async listSpaces() {
        return clone(this.spaces);
    }
    async findSpaceById(id) {
        return clone(this.spaces.find((space) => space.id === id) ?? null);
    }
    async findFirstAvailableSpace() {
        return clone(this.spaces.find((space) => !space.occupied) ?? null);
    }
    async updateSpace(id, payload) {
        const space = this.spaces.find((item) => item.id === id);
        if (!space)
            return null;
        Object.assign(space, payload);
        return clone(space);
    }
    async listPayments(filters = {}) {
        const plate = filters.plate?.trim().toLowerCase();
        const payments = this.payments.filter((payment) => {
            const matchesPlate = !plate || payment.plate.toLowerCase().includes(plate);
            const matchesStatus = !filters.status || payment.status === filters.status;
            return matchesPlate && matchesStatus;
        });
        return clone(payments.sort((a, b) => b.id - a.id));
    }
    async findPaymentById(id) {
        return clone(this.payments.find((payment) => payment.id === id) ?? null);
    }
    async createPayment(payment) {
        const created = { ...payment, id: this.paymentSequence += 1 };
        this.payments.unshift(created);
        return clone(created);
    }
    async updatePayment(id, payload) {
        const payment = this.payments.find((item) => item.id === id);
        if (!payment)
            return null;
        Object.assign(payment, payload);
        return clone(payment);
    }
    async listActivities(limit = 5) {
        return clone(this.activities
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, limit));
    }
    async createActivity(activity) {
        const created = { ...activity, id: this.activitySequence += 1 };
        this.activities.unshift(created);
        return clone(created);
    }
    async listWeeklyIncome() {
        return clone(this.weeklyIncome);
    }
}
exports.InMemoryParkingRepository = InMemoryParkingRepository;
