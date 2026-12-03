import { describe, expect, it } from "bun:test"
import { can } from "./permissions"

describe("permisos por rol", () => {
  it("el admin accede a todos los módulos", () => {
    expect(can("admin", "users")).toBe(true)
    expect(can("admin", "guarantee_types")).toBe(true)
  })

  it("el asesor no gestiona usuarios", () => {
    expect(can("advisor", "users")).toBe(false)
    expect(can("advisor", "loans")).toBe(true)
  })

  it("el cajero cobra pero no gestiona usuarios", () => {
    expect(can("cashier", "payments")).toBe(true)
    expect(can("cashier", "users")).toBe(false)
  })
})
