import { Request, Response } from "express"
import { AuthRequest } from "../types/AuthRequest"
import { AuthError, getUserById, loginUser, registerUser } from "./authService"

interface RegisterBody {
  name?: string
  email?: string
  password?: string
}

interface LoginBody {
  email?: string
  password?: string
}

function isAuthError(error: unknown): error is AuthError {
  return error instanceof AuthError
}

function handleAuthError(res: Response, error: unknown): void {
  console.error("AUTH ERROR:", error)

  if (isAuthError(error)) {
    res.status(error.statusCode).json({ error: error.message })
    return
  }

  res.status(500).json({ error: "Internal server error" })
}

export async function register(req: Request, res: Response): Promise<void> {
  const body = req.body as RegisterBody

  try {
    const result = await registerUser({
      name: body.name ?? "",
      email: body.email ?? "",
      password: body.password ?? ""
    })

    res.status(201).json(result)
  } catch (error) {
    handleAuthError(res, error)
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  const body = req.body as LoginBody

  try {
    const result = await loginUser({
      email: body.email ?? "",
      password: body.password ?? ""
    })

    res.status(200).json(result)
  } catch (error) {
    handleAuthError(res, error)
  }
}

export async function me(req: Request, res: Response): Promise<void> {
  try {
    const authReq = req as AuthRequest

    if (!authReq.user) {
      res.status(401).json({ error: "Unauthorized" })
      return
    }

    const user = await getUserById(authReq.user.id)

    if (!user) {
      res.status(401).json({ error: "Unauthorized" })
      return
    }

    res.status(200).json({ user })
  } catch (error) {
    handleAuthError(res, error)
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ message: "Logged out successfully" })
}
