"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const app_error_1 = require("../utils/app-error");
const time_1 = require("../utils/time");
class PaymentService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    async list(filters) {
        return this.repository.listPayments(filters);
    }
    async getById(id) {
        const payment = await this.repository.findPaymentById(id);
        if (!payment)
            throw new app_error_1.AppError(404, "Pago no encontrado.");
        return payment;
    }
    async markAsPaid(id) {
        const payment = await this.getById(id);
        if (payment.status === "Pagado")
            return payment;
        const updated = await this.repository.updatePayment(id, { status: "Pagado" });
        if (!updated)
            throw new app_error_1.AppError(404, "Pago no encontrado.");
        const currentDate = (0, time_1.now)();
        await this.repository.createActivity({
            time: (0, time_1.toTimeString)(currentDate),
            action: "Pago",
            plate: updated.plate,
            createdAt: currentDate.toISOString(),
        });
        return updated;
    }
}
exports.PaymentService = PaymentService;
