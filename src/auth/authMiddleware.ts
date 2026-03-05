import { NextFunction, Request, RequestHandler, Response } from "express"
import { prisma } from "../lib/prisma"
import { AuthRequest } from "../types/AuthRequest"
import { verifyAccessToken } from "../utils/jwt"

function getBearerToken(authorizationHeader?: string): string | null {
  if (!authorizationHeader) {
    return null
  }

  const [scheme, token] = authorizationHeader.split(" ")
  if (scheme !== "Bearer" || !token) {
    return null
  }

  return token
}

async function handleAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = getBearerToken(req.header("authorization") ?? undefined)

  if (!token) {
    res.status(401).json({ error: "Unauthorized" })
    return
  }

  try {
    const payload = verifyAccessToken(token)

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        role: true
      }
    })

    if (!user) {
      res.status(401).json({ error: "Unauthorized" })
      return
    }

    const authReq = req as AuthRequest
    authReq.user = {
      id: user.id,
      email: user.email,
      role: user.role
    }

    next()
  } catch {
    res.status(401).json({ error: "Invalid or expired token" })
  }
}

export const authMiddleware: RequestHandler = (req, res, next) => {
  void handleAuth(req, res, next)
}
