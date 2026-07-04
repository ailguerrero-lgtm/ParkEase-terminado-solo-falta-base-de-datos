import type {
  ActivityLog,
  AdminUser,
  Payment,
  ParkingSpace,
  PaymentStatus,
  Vehicle,
  VehicleStatus,
  VehicleType,
  WeeklyIncome,
} from "../types/domain";

export interface VehicleFilters {
  search?: string;
  status?: VehicleStatus;
  type?: VehicleType;
}

export interface PaymentFilters {
  status?: PaymentStatus;
  plate?: string;
}

export interface ParkingRepository {
  findAdminByEmail(email: string): Promise<AdminUser | null>;
  findAdminById(id: number): Promise<AdminUser | null>;
  updateAdmin(id: number, payload: Partial<Pick<AdminUser, "name" | "email" | "phone">>): Promise<AdminUser | null>;
  updateAdminPassword(id: number, passwordHash: string): Promise<void>;

  listVehicles(filters?: VehicleFilters): Promise<Vehicle[]>;
  findVehicleById(id: number): Promise<Vehicle | null>;
  findActiveVehicleByPlate(plate: string): Promise<Vehicle | null>;
  createVehicle(vehicle: Omit<Vehicle, "id">): Promise<Vehicle>;
  updateVehicle(id: number, payload: Partial<Vehicle>): Promise<Vehicle | null>;
  deleteVehicle(id: number): Promise<Vehicle | null>;

  listSpaces(): Promise<ParkingSpace[]>;
  findSpaceById(id: string): Promise<ParkingSpace | null>;
  findFirstAvailableSpace(): Promise<ParkingSpace | null>;
  updateSpace(id: string, payload: Partial<ParkingSpace>): Promise<ParkingSpace | null>;

  listPayments(filters?: PaymentFilters): Promise<Payment[]>;
  findPaymentById(id: number): Promise<Payment | null>;
  createPayment(payment: Omit<Payment, "id">): Promise<Payment>;
  updatePayment(id: number, payload: Partial<Payment>): Promise<Payment | null>;

  listActivities(limit?: number): Promise<ActivityLog[]>;
  createActivity(activity: Omit<ActivityLog, "id">): Promise<ActivityLog>;
  listWeeklyIncome(): Promise<WeeklyIncome[]>;
}
