import { envs } from "~/config/envs"

export const auth_token_ttl = {
  invitation: envs.invitation_ttl_hours * 60 * 60,
  password_reset: 60 * 60,
  refresh: envs.refresh_token_ttl_days * 24 * 60 * 60
} as const
