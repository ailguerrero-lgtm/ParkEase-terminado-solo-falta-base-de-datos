export const vehicleTypes = ["Automóvil", "Motocicleta", "Camioneta", "Bus"] as const;
export const vehicleStatuses = ["Activo", "Salió"] as const;
export const paymentStatuses = ["Pagado", "Pendiente"] as const;

export type VehicleType = (typeof vehicleTypes)[number];
export type VehicleStatus = (typeof vehicleStatuses)[number];
export type PaymentStatus = (typeof paymentStatuses)[number];
export type UserRole = "Administrador";
export type ActivityAction = "Entrada" | "Salida" | "Pago" | "Actualización";

export interface Vehicle {
  id: number;
  plate: string;
  type: VehicleType;
  entryTime: string;
  entryAt: string;
  exitTime?: string;
  exitAt?: string;
  status: VehicleStatus;
  spaceId: string;
}

export interface ParkingSpace {
  id: string;
  zone: string;
  number: number;
  occupied: boolean;
  vehiclePlate?: string;
}

export interface Payment {
  id: number;
  plate: string;
  entryTime: string;
  exitTime: string;
  entryAt: string;
  exitAt: string;
  duration: string;
  durationMinutes: number;
  amount: number;
  date: string;
  status: PaymentStatus;
}

export interface ActivityLog {
  id: number;
  time: string;
  action: ActivityAction;
  plate: string;
  space?: string;
  createdAt: string;
}

export interface WeeklyIncome {
  day: string;
  ingresos: number;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  passwordHash: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
}
