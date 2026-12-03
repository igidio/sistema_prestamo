import { describe, expect, it } from "bun:test"
import {
  create_token,
  hash_password,
  hash_token,
  verify_password
} from "./crypto"

describe("crypto", () => {
  it("genera un token opaco y su hash es estable", () => {
    const token = create_token()

    expect(token.length).toBeGreaterThan(20)
    expect(hash_token(token)).toBe(hash_token(token))
    expect(hash_token(token)).not.toBe(hash_token(`${token}x`))
  })

  it("cifra y verifica la contraseña", async () => {
    const hash = await hash_password("prestamo123")

    expect(await verify_password("prestamo123", hash)).toBe(true)
    expect(await verify_password("otra-clave", hash)).toBe(false)
  })
})
