"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
const crypto_1 = require("crypto");
const ITERATIONS = 100000;
const KEY_LENGTH = 64;
const DIGEST = "sha512";
function hashPassword(password) {
    const salt = (0, crypto_1.randomBytes)(16).toString("hex");
    const hash = (0, crypto_1.pbkdf2Sync)(password, salt, ITERATIONS, KEY_LENGTH, DIGEST).toString("hex");
    return `pbkdf2$${ITERATIONS}$${salt}$${hash}`;
}
function verifyPassword(password, storedHash) {
    const [algorithm, iterations, salt, originalHash] = storedHash.split("$");
    if (algorithm !== "pbkdf2" || !iterations || !salt || !originalHash) {
        return false;
    }
    const calculatedHash = (0, crypto_1.pbkdf2Sync)(password, salt, Number(iterations), KEY_LENGTH, DIGEST).toString("hex");
    return (0, crypto_1.timingSafeEqual)(Buffer.from(calculatedHash, "hex"), Buffer.from(originalHash, "hex"));
}
