import { describe, expect, it } from "bun:test";
import { build_wa_me_link, to_digits } from "./wa_me";

describe("wa_me", () => {
  it("normaliza el teléfono a dígitos", () => {
    expect(to_digits("+591 700-00000")).toBe("59170000000");
  });

  it("codifica el mensaje en el enlace", () => {
    const link = build_wa_me_link({
      phone: "+59170000000",
      body: "Hola, ¿cómo estás?",
    });

    expect(link).toBe(
      "https://wa.me/59170000000?text=Hola%2C%20%C2%BFc%C3%B3mo%20est%C3%A1s%3F",
    );
  });
});
