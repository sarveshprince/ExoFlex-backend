import { Role } from "@prisma/client"
import { NextFunction, Request, RequestHandler, Response } from "express"
import { AuthRequest } from "../types/AuthRequest"

function handleRole(requiredRole: Role, req: Request, res: Response, next: NextFunction): void {
  const authReq = req as AuthRequest

  if (!authReq.user) {
    res.status(401).json({ error: "Unauthorized" })
    return
  }

  if (authReq.user.role !== requiredRole) {
    res.status(403).json({ error: "Forbidden" })
    return
  }

  next()
}

export function roleMiddleware(requiredRole: Role): RequestHandler {
  return (req, res, next) => {
    handleRole(requiredRole, req, res, next)
  }
}
