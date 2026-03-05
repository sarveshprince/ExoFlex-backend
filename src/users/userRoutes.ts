import { Router } from "express"
import { authMiddleware } from "../auth/authMiddleware"
import { roleMiddleware } from "../auth/roleMiddleware"
import { getAllUsers } from "./userController"

const userRouter = Router()

userRouter.get("/admin/users", authMiddleware, roleMiddleware("ADMIN"), getAllUsers)

export { userRouter }
