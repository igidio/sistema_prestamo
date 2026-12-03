import { describe, expect, it } from "bun:test";
import { env_schema } from "./env_schema";

const base = {
  database_url: "postgres://prestamo:prestamo@localhost:5432/prestamo",
  jwt_secret: "a".repeat(32),
  jwt_refresh_secret: "b".repeat(32),
};

describe("env_schema", () => {
  it("acepta el mínimo obligatorio y aplica los valores por defecto", () => {
    const result = env_schema.safeParse(base);

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.port).toBe(3000);
      expect(result.data.whatsapp_provider).toBe("wa_me");
      expect(result.data.bun_env).toBe("development");
    }
  });

  it("rechaza cloud_api sin token", () => {
    const result = env_schema.safeParse({
      ...base,
      whatsapp_provider: "cloud_api",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path.join("."));

      expect(paths).toContain("whatsapp_access_token");
    }
  });

  it("acepta cloud_api con sus credenciales y usa v25.0", () => {
    const result = env_schema.safeParse({
      ...base,
      whatsapp_provider: "cloud_api",
      whatsapp_access_token: "token",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.whatsapp_api_version).toBe("v25.0");
      expect(result.data.whatsapp_phone_id).toBe("1559175283946627");
      expect(result.data.whatsapp_business_account_id).toBe("1883868359451941");
    }
  });

  it("rechaza twilio sin credenciales", () => {
    const result = env_schema.safeParse({
      ...base,
      whatsapp_provider: "twilio",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path.join("."));

      expect(paths).toContain("twilio_account_sid");
      expect(paths).toContain("twilio_auth_token");
      expect(paths).toContain("twilio_whatsapp_from");
    }
  });

  it("acepta twilio con sus credenciales", () => {
    const result = env_schema.safeParse({
      ...base,
      whatsapp_provider: "twilio",
      twilio_account_sid: "AC123",
      twilio_auth_token: "secret",
      twilio_whatsapp_from: "whatsapp:+14155238886",
    });

    expect(result.success).toBe(true);
  });
});
