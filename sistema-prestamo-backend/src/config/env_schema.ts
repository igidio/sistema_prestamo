import { z } from "zod"

export const env_schema = z
  .object({
    port: z.coerce.number().int().positive().default(3000),
    database_url: z.string().min(1),
    bun_env: z.enum(["development", "test", "production"]).default("development"),
    jwt_secret: z.string().min(32),
    jwt_refresh_secret: z.string().min(32),
    access_token_ttl: z.string().min(1).default("15m"),
    refresh_token_ttl_days: z.coerce.number().int().positive().default(7),
    invitation_ttl_hours: z.coerce.number().int().positive().default(72),
    public_app_url: z.url().default("http://localhost:4200"),
    whatsapp_provider: z.enum(["wa_me", "cloud_api", "twilio"]).default("wa_me"),
    whatsapp_api_version: z.string().min(1).default("v23.0"),
    whatsapp_token: z.string().min(1).optional(),
    whatsapp_phone_id: z.string().min(1).optional(),
    twilio_account_sid: z.string().min(1).optional(),
    twilio_auth_token: z.string().min(1).optional(),
    twilio_whatsapp_from: z.string().min(1).optional()
  })
  .superRefine((value, context) => {
    if (value.whatsapp_provider === "cloud_api") {
      if (!value.whatsapp_token) {
        context.addIssue({
          code: "custom",
          path: ["whatsapp_token"],
          message: "WHATSAPP_TOKEN es obligatorio cuando WHATSAPP_PROVIDER=cloud_api"
        })
      }

      if (!value.whatsapp_phone_id) {
        context.addIssue({
          code: "custom",
          path: ["whatsapp_phone_id"],
          message: "WHATSAPP_PHONE_ID es obligatorio cuando WHATSAPP_PROVIDER=cloud_api"
        })
      }
    }

    if (value.whatsapp_provider === "twilio") {
      if (!value.twilio_account_sid) {
        context.addIssue({
          code: "custom",
          path: ["twilio_account_sid"],
          message: "TWILIO_ACCOUNT_SID es obligatorio cuando WHATSAPP_PROVIDER=twilio"
        })
      }

      if (!value.twilio_auth_token) {
        context.addIssue({
          code: "custom",
          path: ["twilio_auth_token"],
          message: "TWILIO_AUTH_TOKEN es obligatorio cuando WHATSAPP_PROVIDER=twilio"
        })
      }

      if (!value.twilio_whatsapp_from) {
        context.addIssue({
          code: "custom",
          path: ["twilio_whatsapp_from"],
          message: "TWILIO_WHATSAPP_FROM es obligatorio cuando WHATSAPP_PROVIDER=twilio"
        })
      }
    }
  })

export type envs_type = z.infer<typeof env_schema>
