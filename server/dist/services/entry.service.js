"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntryService = void 0;
class EntryService {
    vehicleService;
    constructor(vehicleService) {
        this.vehicleService = vehicleService;
    }
    async registerEntry(payload) {
        return this.vehicleService.create(payload);
    }
}
exports.EntryService = EntryService;
