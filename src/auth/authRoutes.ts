import { Router } from "express"
import { login, logout, me, register } from "./authController"
import { authMiddleware } from "./authMiddleware"

const authRouter = Router()

authRouter.post("/register", register)
authRouter.post("/login", login)
authRouter.post("/logout", logout)
authRouter.get("/me", authMiddleware, me)

export { authRouter }
