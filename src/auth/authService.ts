import { Prisma, Role } from "@prisma/client"
import { prisma } from "../lib/prisma"
import { createAccessToken } from "../utils/jwt"
import { comparePassword, hashPassword } from "../utils/password"

export class AuthError extends Error {
  statusCode: number

  constructor(message: string, statusCode = 400) {
    super(message)
    this.statusCode = statusCode
  }
}

export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface LoginInput {
  email: string
  password: string
}

interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
}

interface AuthResponse {
  token: string
  user: AuthUser
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function normalizeEmail(rawEmail: string): string {
  const trimmed = rawEmail.trim()
  const markdownMailtoMatch = trimmed.match(/\((?:mailto:)?([^)]+)\)/i)

  if (markdownMailtoMatch?.[1]) {
    return markdownMailtoMatch[1].trim().toLowerCase()
  }

  if (trimmed.toLowerCase().startsWith("mailto:")) {
    return trimmed.slice("mailto:".length).trim().toLowerCase()
  }

  return trimmed.toLowerCase()
}

function toAuthUser(user: { id: string; name: string; email: string; role: Role }): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  }
}

function validateRegisterInput(input: RegisterInput): RegisterInput {
  const name = input.name.trim()
  const email = normalizeEmail(input.email)
  const password = input.password

  if (!name || !email || !password) {
    throw new AuthError("Missing required fields", 400)
  }

  if (name.length < 2) {
    throw new AuthError("Name must be at least 2 characters long", 400)
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw new AuthError("A valid email is required", 400)
  }

  if (password.length < 8) {
    throw new AuthError("Password must be at least 8 characters long", 400)
  }

  return { name, email, password }
}

function validateLoginInput(input: LoginInput): LoginInput {
  const email = normalizeEmail(input.email)
  const password = input.password

  if (!email || !password) {
    throw new AuthError("Email and password are required", 400)
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw new AuthError("A valid email is required", 400)
  }

  return { email, password }
}

export async function registerUser(data: RegisterInput): Promise<AuthResponse> {
  const { name, email, password } = validateRegisterInput(data)

  const existing = await prisma.user.findUnique({
    where: { email }
  })

  if (existing) {
    throw new AuthError("User already exists", 409)
  }

  const passwordHash = await hashPassword(password)
  let user: AuthUser

  try {
    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    })

    user = toAuthUser(created)
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AuthError("User already exists", 409)
    }

    throw error
  }

  const token = createAccessToken(user)

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  }
}

export async function loginUser(data: LoginInput): Promise<AuthResponse> {
  const { email, password } = validateLoginInput(data)

  const user = await prisma.user.findUnique({
    where: { email }
  })

  if (!user) {
    throw new AuthError("Invalid credentials", 401)
  }

  const valid = await comparePassword(password, user.passwordHash)

  if (!valid) {
    throw new AuthError("Invalid credentials", 401)
  }

  const safeUser = toAuthUser(user)
  const token = createAccessToken(safeUser)

  return {
    token,
    user: safeUser
  }
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    }
  })
}
