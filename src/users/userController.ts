import type { Request, Response } from "express"
import { prisma } from "../lib/prisma"

export async function getAllUsers(_: Request, res: Response): Promise<Response> {
  const users = await prisma.user.findMany({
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
  })

  return res.json({ users })
}
