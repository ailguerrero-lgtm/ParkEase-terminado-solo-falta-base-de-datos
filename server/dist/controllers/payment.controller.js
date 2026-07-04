"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.markPaymentAsPaid = exports.getPayment = exports.listPayments = void 0;
const services_1 = require("../services");
const async_handler_1 = require("../utils/async-handler");
exports.listPayments = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const payments = await services_1.services.payments.list(res.locals.validated.query);
    res.json({ success: true, data: payments });
});
exports.getPayment = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const payment = await services_1.services.payments.getById(res.locals.validated.params.id);
    res.json({ success: true, data: payment });
});
exports.markPaymentAsPaid = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const payment = await services_1.services.payments.markAsPaid(res.locals.validated.params.id);
    res.json({ success: true, data: payment });
});
