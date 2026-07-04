"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.now = now;
exports.toTimeString = toTimeString;
exports.toDateString = toDateString;
exports.calculateDuration = calculateDuration;
exports.calculateAmount = calculateAmount;
function now() {
    return new Date();
}
function toTimeString(date) {
    return date.toLocaleTimeString("es-CO", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });
}
function toDateString(date) {
    return date.toISOString().split("T")[0];
}
function calculateDuration(entryAt, exitAt) {
    const diffMinutes = Math.max(1, Math.round((new Date(exitAt).getTime() - new Date(entryAt).getTime()) / 60000));
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    return {
        minutes: diffMinutes,
        label: `${hours}h ${minutes}m`,
    };
}
function calculateAmount(durationMinutes, hourlyRate) {
    return Math.ceil(durationMinutes / 60) * hourlyRate;
}
