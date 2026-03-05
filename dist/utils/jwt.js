"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAccessToken = createAccessToken;
exports.verifyAccessToken = verifyAccessToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function getJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not set");
    }
    return secret;
}
function getJwtExpiresIn() {
    return (process.env.JWT_EXPIRES_IN ?? "1h");
}
function createAccessToken(user) {
    return jsonwebtoken_1.default.sign({
        sub: user.id,
        email: user.email,
        role: user.role
    }, getJwtSecret(), { expiresIn: getJwtExpiresIn() });
}
function verifyAccessToken(token) {
    const decoded = jsonwebtoken_1.default.verify(token, getJwtSecret());
    if (typeof decoded !== "object" || decoded === null) {
        throw new Error("Invalid token payload");
    }
    const payload = decoded;
    if (!payload.sub || !payload.email || !payload.role) {
        throw new Error("Invalid token payload");
    }
    return payload;
}
