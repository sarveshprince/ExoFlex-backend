import bcrypt from "bcrypt"

const DEFAULT_SALT_ROUNDS = 12

function getSaltRounds(): number {
  const parsed = Number(process.env.BCRYPT_SALT_ROUNDS)
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_SALT_ROUNDS
  }

  return Math.floor(parsed)
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, getSaltRounds())
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}
