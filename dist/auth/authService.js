"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthError = void 0;
exports.registerUser = registerUser;
exports.loginUser = loginUser;
exports.getUserById = getUserById;
const client_1 = require("@prisma/client");
const prisma_1 = require("../lib/prisma");
const jwt_1 = require("../utils/jwt");
const password_1 = require("../utils/password");
class AuthError extends Error {
    constructor(message, statusCode = 400) {
        super(message);
        this.statusCode = statusCode;
    }
}
exports.AuthError = AuthError;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function normalizeEmail(rawEmail) {
    const trimmed = rawEmail.trim();
    const markdownMailtoMatch = trimmed.match(/\((?:mailto:)?([^)]+)\)/i);
    if (markdownMailtoMatch?.[1]) {
        return markdownMailtoMatch[1].trim().toLowerCase();
    }
    if (trimmed.toLowerCase().startsWith("mailto:")) {
        return trimmed.slice("mailto:".length).trim().toLowerCase();
    }
    return trimmed.toLowerCase();
}
function toAuthUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };
}
function validateRegisterInput(input) {
    const name = input.name.trim();
    const email = normalizeEmail(input.email);
    const password = input.password;
    if (!name || !email || !password) {
        throw new AuthError("Missing required fields", 400);
    }
    if (name.length < 2) {
        throw new AuthError("Name must be at least 2 characters long", 400);
    }
    if (!EMAIL_PATTERN.test(email)) {
        throw new AuthError("A valid email is required", 400);
    }
    if (password.length < 8) {
        throw new AuthError("Password must be at least 8 characters long", 400);
    }
    return { name, email, password };
}
function validateLoginInput(input) {
    const email = normalizeEmail(input.email);
    const password = input.password;
    if (!email || !password) {
        throw new AuthError("Email and password are required", 400);
    }
    if (!EMAIL_PATTERN.test(email)) {
        throw new AuthError("A valid email is required", 400);
    }
    return { email, password };
}
async function registerUser(data) {
    const { name, email, password } = validateRegisterInput(data);
    const existing = await prisma_1.prisma.user.findUnique({
        where: { email }
    });
    if (existing) {
        throw new AuthError("User already exists", 409);
    }
    const passwordHash = await (0, password_1.hashPassword)(password);
    let user;
    try {
        const created = await prisma_1.prisma.user.create({
            data: {
                name,
                email,
                passwordHash
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true
            }
        });
        user = toAuthUser(created);
    }
    catch (error) {
        if (error instanceof client_1.Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            throw new AuthError("User already exists", 409);
        }
        throw error;
    }
    const token = (0, jwt_1.createAccessToken)(user);
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
}
async function loginUser(data) {
    const { email, password } = validateLoginInput(data);
    const user = await prisma_1.prisma.user.findUnique({
        where: { email }
    });
    if (!user) {
        throw new AuthError("Invalid credentials", 401);
    }
    const valid = await (0, password_1.comparePassword)(password, user.passwordHash);
    if (!valid) {
        throw new AuthError("Invalid credentials", 401);
    }
    const safeUser = toAuthUser(user);
    const token = (0, jwt_1.createAccessToken)(safeUser);
    return {
        token,
        user: safeUser
    };
}
async function getUserById(id) {
    return prisma_1.prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true
        }
    });
}
