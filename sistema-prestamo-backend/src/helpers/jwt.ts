import { SignJWT, jwtVerify } from "jose"
import type { user_role } from "~/auth/permissions"
import { envs } from "~/config/envs"

export type access_payload = {
  id: number
  username: string
  email: string
  role: user_role
}

const secret = new TextEncoder().encode(envs.jwt_secret)

export const sign_access_token = async (payload: access_payload) =>
  await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(envs.access_token_ttl)
    .sign(secret)

export const verify_access_token = async (token: string) => {
  try {
    const { payload } = await jwtVerify(token, secret)

    if (typeof payload.id !== "number") return null
    if (typeof payload.username !== "string") return null
    if (typeof payload.email !== "string") return null
    if (typeof payload.role !== "string") return null

    return payload as unknown as access_payload
  } catch {
    return null
  }
}
