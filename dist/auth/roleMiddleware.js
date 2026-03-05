"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roleMiddleware = roleMiddleware;
function handleRole(requiredRole, req, res, next) {
    const authReq = req;
    if (!authReq.user) {
        res.status(401).json({ error: "Unauthorized" });
        return;
    }
    if (authReq.user.role !== requiredRole) {
        res.status(403).json({ error: "Forbidden" });
        return;
    }
    next();
}
function roleMiddleware(requiredRole) {
    return (req, res, next) => {
        handleRole(requiredRole, req, res, next);
    };
}
