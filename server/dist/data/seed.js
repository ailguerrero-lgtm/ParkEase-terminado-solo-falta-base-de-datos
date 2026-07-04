"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminSeed = exports.initialActivities = exports.initialWeeklyIncome = exports.initialPayments = exports.initialVehicles = void 0;
exports.buildInitialSpaces = buildInitialSpaces;
const env_1 = require("../config/env");
const today = new Date();
const todayIso = today.toISOString().split("T")[0];
function isoAt(time, daysAgo = 0) {
    const [hours, minutes] = time.split(":").map(Number);
    const date = new Date(today);
    date.setDate(date.getDate() - daysAgo);
    date.setHours(hours, minutes, 0, 0);
    return date.toISOString();
}
exports.initialVehicles = [
    { id: 1, plate: "ABC-123", type: "Automóvil", entryTime: "08:15", entryAt: isoAt("08:15"), status: "Activo", spaceId: "A-01" },
    { id: 2, plate: "XYZ-456", type: "Motocicleta", entryTime: "09:30", entryAt: isoAt("09:30"), status: "Activo", spaceId: "B-03" },
    { id: 3, plate: "DEF-789", type: "Camioneta", entryTime: "07:45", entryAt: isoAt("07:45"), status: "Activo", spaceId: "A-05" },
    { id: 4, plate: "GHI-012", type: "Automóvil", entryTime: "10:00", entryAt: isoAt("10:00"), status: "Activo", spaceId: "C-02" },
    { id: 5, plate: "JKL-345", type: "Automóvil", entryTime: "06:20", entryAt: isoAt("06:20", 1), exitTime: "11:00", exitAt: isoAt("11:00", 1), status: "Salió", spaceId: "A-02" },
    { id: 6, plate: "MNO-678", type: "Motocicleta", entryTime: "11:15", entryAt: isoAt("11:15"), status: "Activo", spaceId: "B-01" },
];
function buildInitialSpaces() {
    const spaces = [];
    const occupiedMap = new Map(exports.initialVehicles
        .filter((vehicle) => vehicle.status === "Activo")
        .map((vehicle) => [vehicle.spaceId, vehicle.plate]));
    ["A", "B", "C"].forEach((zone) => {
        for (let i = 1; i <= 8; i += 1) {
            const id = `${zone}-${String(i).padStart(2, "0")}`;
            const vehiclePlate = occupiedMap.get(id);
            spaces.push({
                id,
                zone,
                number: i,
                occupied: Boolean(vehiclePlate),
                vehiclePlate,
            });
        }
    });
    return spaces;
}
exports.initialPayments = [
    { id: 1, plate: "JKL-345", entryTime: "06:20", exitTime: "11:00", entryAt: isoAt("06:20", 1), exitAt: isoAt("11:00", 1), duration: "4h 40m", durationMinutes: 280, amount: 9300, date: todayIso, status: "Pagado" },
    { id: 2, plate: "QRS-901", entryTime: "07:00", exitTime: "09:30", entryAt: isoAt("07:00", 1), exitAt: isoAt("09:30", 1), duration: "2h 30m", durationMinutes: 150, amount: 5000, date: todayIso, status: "Pagado" },
    { id: 3, plate: "TUV-234", entryTime: "08:45", exitTime: "12:15", entryAt: isoAt("08:45", 2), exitAt: isoAt("12:15", 2), duration: "3h 30m", durationMinutes: 210, amount: 7000, date: todayIso, status: "Pagado" },
    { id: 4, plate: "WXY-567", entryTime: "09:00", exitTime: "14:00", entryAt: isoAt("09:00", 2), exitAt: isoAt("14:00", 2), duration: "5h 00m", durationMinutes: 300, amount: 10000, date: todayIso, status: "Pendiente" },
];
exports.initialWeeklyIncome = [
    { day: "Lun", ingresos: 42000 },
    { day: "Mar", ingresos: 38000 },
    { day: "Mié", ingresos: 55000 },
    { day: "Jue", ingresos: 47000 },
    { day: "Vie", ingresos: 63000 },
    { day: "Sáb", ingresos: 71000 },
    { day: "Dom", ingresos: 31300 },
];
exports.initialActivities = [
    { id: 1, time: "11:32", action: "Salida", plate: "JKL-345", space: "A-02", createdAt: isoAt("11:32") },
    { id: 2, time: "11:15", action: "Entrada", plate: "MNO-678", space: "B-01", createdAt: isoAt("11:15") },
    { id: 3, time: "10:00", action: "Entrada", plate: "GHI-012", space: "C-02", createdAt: isoAt("10:00") },
    { id: 4, time: "09:30", action: "Entrada", plate: "XYZ-456", space: "B-03", createdAt: isoAt("09:30") },
    { id: 5, time: "08:15", action: "Entrada", plate: "ABC-123", space: "A-01", createdAt: isoAt("08:15") },
];
exports.adminSeed = {
    id: 1,
    name: env_1.env.adminName,
    email: env_1.env.adminEmail,
    phone: env_1.env.adminPhone,
    role: "Administrador",
};
