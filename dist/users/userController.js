"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllUsers = getAllUsers;
const prisma_1 = require("../lib/prisma");
async function getAllUsers(_, res) {
    const users = await prisma_1.prisma.user.findMany({
        orderBy: {
            createdAt: "desc"
        },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            createdAt: true,
            updatedAt: true
        }
    });
    return res.json({ users });
}
