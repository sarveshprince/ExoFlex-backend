"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashPassword = hashPassword;
exports.comparePassword = comparePassword;
const bcrypt_1 = __importDefault(require("bcrypt"));
const DEFAULT_SALT_ROUNDS = 12;
function getSaltRounds() {
    const parsed = Number(process.env.BCRYPT_SALT_ROUNDS);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        return DEFAULT_SALT_ROUNDS;
    }
    return Math.floor(parsed);
}
async function hashPassword(password) {
    return bcrypt_1.default.hash(password, getSaltRounds());
}
async function comparePassword(password, hash) {
    return bcrypt_1.default.compare(password, hash);
}
