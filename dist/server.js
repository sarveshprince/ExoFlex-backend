"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const dotenv_1 = __importDefault(require("dotenv"));
const prisma_1 = require("./lib/prisma");
const authRoutes_1 = require("./auth/authRoutes");
const userRoutes_1 = require("./users/userRoutes");
dotenv_1.default.config();
if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
    throw new Error("DATABASE_URL and JWT_SECRET must be set");
}
const app = (0, express_1.default)();
app.set("trust proxy", 1);
app.use(express_1.default.json());
app.use((0, cors_1.default)({
    origin: "http://172.16.0.2:8080",
    credentials: true
}));
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: "*"
    }
});
app.get("/", (req, res) => {
    res.send("ExoFlex backend running");
});
app.use("/auth", authRoutes_1.authRouter);
app.use("/", userRoutes_1.userRouter);
io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
});
function generateFakeSensorData() {
    return {
        deviceId: "exo-01",
        imuX: Number((Math.random() * 2 - 1).toFixed(2)),
        imuY: Number((Math.random() * 2 - 1).toFixed(2)),
        imuZ: Number((Math.random() * 2 - 1).toFixed(2)),
        torque: Number((Math.random() * 40 + 10).toFixed(2)),
        pressure: Number((Math.random() * 100).toFixed(2)),
        timestamp: new Date()
    };
}
setInterval(async () => {
    const data = generateFakeSensorData();
    io.emit("sensor-update", data);
    try {
        await prisma_1.prisma.sensorData.create({
            data
        });
    }
    catch (err) {
        console.log("DB insert skipped:", err);
    }
}, 1000);
app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
});
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
});
