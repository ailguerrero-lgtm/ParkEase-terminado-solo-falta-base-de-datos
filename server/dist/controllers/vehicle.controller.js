"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteVehicle = exports.updateVehicle = exports.createVehicle = exports.getVehicle = exports.listVehicles = void 0;
const services_1 = require("../services");
const async_handler_1 = require("../utils/async-handler");
exports.listVehicles = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const vehicles = await services_1.services.vehicles.list(res.locals.validated.query);
    res.json({ success: true, data: vehicles });
});
exports.getVehicle = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const vehicle = await services_1.services.vehicles.getById(res.locals.validated.params.id);
    res.json({ success: true, data: vehicle });
});
exports.createVehicle = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const vehicle = await services_1.services.vehicles.create(res.locals.validated.body);
    res.status(201).json({ success: true, data: vehicle });
});
exports.updateVehicle = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    const vehicle = await services_1.services.vehicles.update(res.locals.validated.params.id, res.locals.validated.body);
    res.json({ success: true, data: vehicle });
});
exports.deleteVehicle = (0, async_handler_1.asyncHandler)(async (_req, res) => {
    await services_1.services.vehicles.delete(res.locals.validated.params.id);
    res.json({ success: true, message: "Vehículo eliminado correctamente." });
});
