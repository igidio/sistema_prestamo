import { describe, expect, it } from "bun:test"
import { slugify } from "./slug"

describe("slugify", () => {
  it("quita acentos y espacios", () => {
    expect(slugify("Vehículo")).toBe("vehiculo")
    expect(slugify("  Joya fina  ")).toBe("joya-fina")
  })

  it("colapsa separadores", () => {
    expect(slugify("Electrónico / Varios")).toBe("electronico-varios")
  })
})
