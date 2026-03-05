import express from "express"
import cors from "cors"
import http from "http"
import { Server } from "socket.io"
import dotenv from "dotenv"
import { prisma } from "./lib/prisma"
import { authRouter } from "./auth/authRoutes"
import { userRouter } from "./users/userRoutes"

dotenv.config()

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  throw new Error("DATABASE_URL and JWT_SECRET must be set")
}

const app = express()

app.set("trust proxy", 1)
app.use(express.json())
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:8080",
    credentials: true
  })
)

const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:8080"
  }
})

app.get("/", (req, res) => {
  res.send("ExoFlex backend running")
})

app.use("/auth", authRouter)
app.use("/", userRouter)

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id)
})

function generateFakeSensorData() {
  return {
    deviceId: "exo-01",
    imuX: Number((Math.random() * 2 - 1).toFixed(2)),
    imuY: Number((Math.random() * 2 - 1).toFixed(2)),
    imuZ: Number((Math.random() * 2 - 1).toFixed(2)),
    torque: Number((Math.random() * 40 + 10).toFixed(2)),
    pressure: Number((Math.random() * 100).toFixed(2)),
    timestamp: new Date()
  }
}

setInterval(async () => {
  const data = generateFakeSensorData()

  io.emit("sensor-update", data)

  try {
    await prisma.sensorData.create({
      data
    })
  } catch (err) {
    console.log("DB insert skipped:", err)
  }
}, 1000)

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err)
  res.status(500).json({ error: "Internal server error" })
})

const PORT = process.env.PORT || 5000

server.listen(PORT, () => {
  console.log(`Server running on ${PORT}`)
})
