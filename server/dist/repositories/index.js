"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parkingRepository = void 0;
const in_memory_parking_repository_1 = require("./in-memory-parking.repository");
exports.parkingRepository = new in_memory_parking_repository_1.InMemoryParkingRepository();
