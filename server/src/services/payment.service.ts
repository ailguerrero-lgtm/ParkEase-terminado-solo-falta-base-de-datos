import type { PaymentFilters } from "../repositories/parking.repository";
import type { ParkingRepository } from "../repositories/parking.repository";
import { AppError } from "../utils/app-error";
import { now, toTimeString } from "../utils/time";

export class PaymentService {
  constructor(private readonly repository: ParkingRepository) {}

  async list(filters: PaymentFilters) {
    return this.repository.listPayments(filters);
  }

  async getById(id: number) {
    const payment = await this.repository.findPaymentById(id);
    if (!payment) throw new AppError(404, "Pago no encontrado.");
    return payment;
  }

  async markAsPaid(id: number) {
    const payment = await this.getById(id);

    if (payment.status === "Pagado") return payment;

    const updated = await this.repository.updatePayment(id, { status: "Pagado" });
    if (!updated) throw new AppError(404, "Pago no encontrado.");

    const currentDate = now();
    await this.repository.createActivity({
      time: toTimeString(currentDate),
      action: "Pago",
      plate: updated.plate,
      createdAt: currentDate.toISOString(),
    });

    return updated;
  }
}
