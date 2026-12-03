import { env_schema } from "./env_schema";

const provider =
  process.env.WHATSAPP_PROVIDER === "api"
    ? "cloud_api"
    : process.env.WHATSAPP_PROVIDER;

const parse_result = env_schema.safeParse({
  port: process.env.PORT,
  database_url: process.env.DATABASE_URL,
  bun_env: process.env.BUN_ENV,
  jwt_secret: process.env.JWT_SECRET,
  jwt_refresh_secret: process.env.JWT_REFRESH_SECRET,
  access_token_ttl: process.env.ACCESS_TOKEN_TTL,
  refresh_token_ttl_days: process.env.REFRESH_TOKEN_TTL_DAYS,
  invitation_ttl_hours: process.env.INVITATION_TTL_HOURS,
  public_app_url: process.env.PUBLIC_APP_URL,
  whatsapp_provider: provider,
  whatsapp_api_version: process.env.WHATSAPP_API_VERSION,
  whatsapp_access_token:
    process.env.WHATSAPP_ACCESS_TOKEN ||
    process.env.WHATSAPP_TOKEN ||
    undefined,
  whatsapp_phone_id: process.env.WHATSAPP_PHONE_ID,
  whatsapp_business_account_id: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID,
  whatsapp_test_recipient: process.env.WHATSAPP_TEST_RECIPIENT || undefined,
  twilio_account_sid: process.env.TWILIO_ACCOUNT_SID || undefined,
  twilio_auth_token: process.env.TWILIO_AUTH_TOKEN || undefined,
  twilio_whatsapp_from: process.env.TWILIO_WHATSAPP_FROM || undefined,
});

if (!parse_result.success) {
  console.error("Variables de entorno inválidas:");

  for (const issue of parse_result.error.issues) {
    console.error(`- ${issue.path.join(".")}: ${issue.message}`);
  }

  process.exit(1);
}

export const envs = parse_result.data;
export type { envs_type } from "./env_schema";
