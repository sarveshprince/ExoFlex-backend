import { Role } from "@prisma/client"
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken"

export interface TokenUser {
  id: string
  email: string
  role: Role
}

export interface AccessTokenPayload extends JwtPayload {
  sub: string
  email: string
  role: Role
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error("JWT_SECRET is not set")
  }

  return secret
}

function getJwtExpiresIn(): SignOptions["expiresIn"] {
  return (process.env.JWT_EXPIRES_IN ?? "1h") as SignOptions["expiresIn"]
}

export function createAccessToken(user: TokenUser): string {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role
    },
    getJwtSecret(),
    { expiresIn: getJwtExpiresIn() }
  )
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, getJwtSecret())

  if (typeof decoded !== "object" || decoded === null) {
    throw new Error("Invalid token payload")
  }

  const payload = decoded as Partial<AccessTokenPayload>

  if (!payload.sub || !payload.email || !payload.role) {
    throw new Error("Invalid token payload")
  }

  return payload as AccessTokenPayload
}
