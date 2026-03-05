"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.me = me;
exports.logout = logout;
const authService_1 = require("./authService");
function isAuthError(error) {
    return error instanceof authService_1.AuthError;
}
function handleAuthError(res, error) {
    console.error("AUTH ERROR:", error);
    if (isAuthError(error)) {
        res.status(error.statusCode).json({ error: error.message });
        return;
    }
    res.status(500).json({ error: "Internal server error" });
}
async function register(req, res) {
    const body = req.body;
    try {
        const result = await (0, authService_1.registerUser)({
            name: body.name ?? "",
            email: body.email ?? "",
            password: body.password ?? ""
        });
        res.status(201).json(result);
    }
    catch (error) {
        handleAuthError(res, error);
    }
}
async function login(req, res) {
    const body = req.body;
    try {
        const result = await (0, authService_1.loginUser)({
            email: body.email ?? "",
            password: body.password ?? ""
        });
        res.status(200).json(result);
    }
    catch (error) {
        handleAuthError(res, error);
    }
}
async function me(req, res) {
    try {
        const authReq = req;
        if (!authReq.user) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const user = await (0, authService_1.getUserById)(authReq.user.id);
        if (!user) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        res.status(200).json({ user });
    }
    catch (error) {
        handleAuthError(res, error);
    }
}
async function logout(_req, res) {
    res.status(200).json({ message: "Logged out successfully" });
}
