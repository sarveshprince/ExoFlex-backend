"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const prisma_1 = require("../lib/prisma");
const jwt_1 = require("../utils/jwt");
function getBearerToken(authorizationHeader) {
    if (!authorizationHeader) {
        return null;
    }
    const [scheme, token] = authorizationHeader.split(" ");
    if (scheme !== "Bearer" || !token) {
        return null;
    }
    return token;
}
async function handleAuth(req, res, next) {
    const token = getBearerToken(req.header("authorization") ?? undefined);
    if (!token) {
        res.status(401).json({ error: "Unauthorized" });
        return;
    }
    try {
        const payload = (0, jwt_1.verifyAccessToken)(token);
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: payload.sub },
            select: {
                id: true,
                email: true,
                role: true
            }
        });
        if (!user) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const authReq = req;
        authReq.user = {
            id: user.id,
            email: user.email,
            role: user.role
        };
        next();
    }
    catch {
        res.status(401).json({ error: "Invalid or expired token" });
    }
}
const authMiddleware = (req, res, next) => {
    void handleAuth(req, res, next);
};
exports.authMiddleware = authMiddleware;
