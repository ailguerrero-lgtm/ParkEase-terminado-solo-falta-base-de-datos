import {
  adminSeed,
  buildInitialSpaces,
  initialActivities,
  initialPayments,
  initialVehicles,
  initialWeeklyIncome,
} from "../data/seed";
import type {
  ActivityLog,
  AdminUser,
  Payment,
  ParkingSpace,
  Vehicle,
  WeeklyIncome,
} from "../types/domain";
import { hashPassword } from "../utils/password";
import { env } from "../config/env";
import type { ParkingRepository, PaymentFilters, VehicleFilters } from "./parking.repository";

function clone<T>(value: T): T {
  return structuredClone(value);
}

export class InMemoryParkingRepository implements ParkingRepository {
  private admins: AdminUser[] = [
    {
      ...adminSeed,
      passwordHash: hashPassword(env.adminPassword),
    },
  ];

  private vehicles: Vehicle[] = clone(initialVehicles);
  private spaces: ParkingSpace[] = buildInitialSpaces();
  private payments: Payment[] = clone(initialPayments);
  private activities: ActivityLog[] = clone(initialActivities);
  private weeklyIncome: WeeklyIncome[] = clone(initialWeeklyIncome);

  private vehicleSequence = Math.max(...this.vehicles.map((vehicle) => vehicle.id), 0);
  private paymentSequence = Math.max(...this.payments.map((payment) => payment.id), 0);
  private activitySequence = Math.max(...this.activities.map((activity) => activity.id), 0);

  async findAdminByEmail(email: string) {
    return clone(this.admins.find((admin) => admin.email.toLowerCase() === email.toLowerCase()) ?? null);
  }

  async findAdminById(id: number) {
    return clone(this.admins.find((admin) => admin.id === id) ?? null);
  }

  async updateAdmin(id: number, payload: Partial<Pick<AdminUser, "name" | "email" | "phone">>) {
    const admin = this.admins.find((item) => item.id === id);
    if (!admin) return null;

    Object.assign(admin, payload);
    return clone(admin);
  }

  async updateAdminPassword(id: number, passwordHash: string) {
    const admin = this.admins.find((item) => item.id === id);
    if (admin) admin.passwordHash = passwordHash;
  }

  async listVehicles(filters: VehicleFilters = {}) {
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

  async findVehicleById(id: number) {
    return clone(this.vehicles.find((vehicle) => vehicle.id === id) ?? null);
  }

  async findActiveVehicleByPlate(plate: string) {
    return clone(
      this.vehicles.find(
        (vehicle) => vehicle.plate.toLowerCase() === plate.toLowerCase() && vehicle.status === "Activo",
      ) ?? null,
    );
  }

  async createVehicle(vehicle: Omit<Vehicle, "id">) {
    const created: Vehicle = { ...vehicle, id: this.vehicleSequence += 1 };
    this.vehicles.unshift(created);
    return clone(created);
  }

  async updateVehicle(id: number, payload: Partial<Vehicle>) {
    const vehicle = this.vehicles.find((item) => item.id === id);
    if (!vehicle) return null;

    Object.assign(vehicle, payload);
    return clone(vehicle);
  }

  async deleteVehicle(id: number) {
    const index = this.vehicles.findIndex((vehicle) => vehicle.id === id);
    if (index === -1) return null;

    const [deleted] = this.vehicles.splice(index, 1);
    return clone(deleted);
  }

  async listSpaces() {
    return clone(this.spaces);
  }

  async findSpaceById(id: string) {
    return clone(this.spaces.find((space) => space.id === id) ?? null);
  }

  async findFirstAvailableSpace() {
    return clone(this.spaces.find((space) => !space.occupied) ?? null);
  }

  async updateSpace(id: string, payload: Partial<ParkingSpace>) {
    const space = this.spaces.find((item) => item.id === id);
    if (!space) return null;

    Object.assign(space, payload);
    return clone(space);
  }

  async listPayments(filters: PaymentFilters = {}) {
    const plate = filters.plate?.trim().toLowerCase();
    const payments = this.payments.filter((payment) => {
      const matchesPlate = !plate || payment.plate.toLowerCase().includes(plate);
      const matchesStatus = !filters.status || payment.status === filters.status;
      return matchesPlate && matchesStatus;
    });

    return clone(payments.sort((a, b) => b.id - a.id));
  }

  async findPaymentById(id: number) {
    return clone(this.payments.find((payment) => payment.id === id) ?? null);
  }

  async createPayment(payment: Omit<Payment, "id">) {
    const created: Payment = { ...payment, id: this.paymentSequence += 1 };
    this.payments.unshift(created);
    return clone(created);
  }

  async updatePayment(id: number, payload: Partial<Payment>) {
    const payment = this.payments.find((item) => item.id === id);
    if (!payment) return null;

    Object.assign(payment, payload);
    return clone(payment);
  }

  async listActivities(limit = 5) {
    return clone(
      this.activities
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, limit),
    );
  }

  async createActivity(activity: Omit<ActivityLog, "id">) {
    const created: ActivityLog = { ...activity, id: this.activitySequence += 1 };
    this.activities.unshift(created);
    return clone(created);
  }

  async listWeeklyIncome() {
    return clone(this.weeklyIncome);
  }
}
