import { role_features } from "~/auth/permissions"
import { ServerError } from "~/classes/server_error"
import { envs } from "~/config/envs"
import { auth_token_ttl } from "~/data/auth.data"
import { error_messages } from "~/data/error_messages"
import db from "~/database"
import {
  create_token,
  hash_password,
  hash_token,
  verify_password
} from "~/helpers/crypto"
import { sign_access_token } from "~/helpers/jwt"
import type {
  ForgotDto,
  LoginDto,
  LogoutDto,
  RefreshDto,
  ResetDto
} from "./auth.dto"
import { auth_repository, type session_user } from "./auth.repository"

const expires_in = (seconds: number) => new Date(Date.now() + seconds * 1000)

const refresh_reuse_grace_ms = 60 * 1000

const issue_session = async (user: session_user) => {
  const access_token = await sign_access_token({
    id: user.id,
    email: user.email,
    role: user.role
  })

  const refresh_token = create_token()

  await auth_repository.create_token({
    token_hash: hash_token(refresh_token),
    purpose: "refresh",
    user_id: user.id,
    expires_at: expires_in(auth_token_ttl.refresh)
  })

  return { access_token, refresh_token }
}

const build_me = async (user_id: number) => {
  const user = await auth_repository.find_user_profile(user_id)

  if (!user) throw new ServerError(error_messages.user_not_found, 404)

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    profile: {
      id: user.profile_id,
      ci: user.ci,
      ci_ext: user.ci_ext,
      first_name: user.first_name,
      last_name: user.last_name,
      phone: user.phone,
      email: user.profile_email,
      address: user.address
    },
    permissions: role_features[user.role]
  }
}

export const auth_service = {
  find_authenticated: async (id: number) =>
    await auth_repository.find_session_user(id),

  login: async (data: LoginDto) => {
    const email = data.email.trim().toLowerCase()
    const user = await auth_repository.find_user_by_email(email)
    const valid =
      user !== null && (await verify_password(data.password, user.password))

    if (!user || !valid) {
      throw new ServerError(error_messages.invalid_credentials, 401)
    }

    if (user.deactivated_at) {
      throw new ServerError(error_messages.user_disabled, 403, "user_disabled")
    }

    const tokens = await issue_session(user)
    const me = await build_me(user.id)

    return { ...tokens, user: me }
  },

  refresh: async (data: RefreshDto) => {
    const token_hash = hash_token(data.refresh_token)
    const token = await auth_repository.find_token(token_hash, "refresh")

    const reused_recently =
      token?.used_at !== null &&
      token?.used_at !== undefined &&
      Date.now() - token.used_at.getTime() <= refresh_reuse_grace_ms

    if (
      !token ||
      (token.used_at && !reused_recently) ||
      token.revoked_at ||
      token.expires_at.getTime() <= Date.now() ||
      token.user_id === null
    ) {
      throw new ServerError(error_messages.invalid_refresh, 401)
    }

    const user = await auth_repository.find_session_user(token.user_id)

    if (!user) throw new ServerError(error_messages.invalid_refresh, 401)

    if (user.deactivated_at) {
      await auth_repository.revoke_user_tokens(user.id, "refresh")

      throw new ServerError(error_messages.user_disabled, 403, "user_disabled")
    }

    if (!token.used_at) await auth_repository.consume_token(token.id)

    return await issue_session(user)
  },

  logout: async (user: session_user, data: LogoutDto) => {
    if (data.refresh_token) {
      const token = await auth_repository.find_token(
        hash_token(data.refresh_token),
        "refresh"
      )

      if (token && token.user_id === user.id) {
        await auth_repository.revoke_token(token.token_hash)
      }
    }

    await auth_repository.revoke_user_tokens(user.id, "refresh")

    return { message: "Sesión cerrada." }
  },

  me: async (user_id: number) => await build_me(user_id),

  forgot: async (data: ForgotDto) => {
    const email = data.email.trim().toLowerCase()
    const user = await auth_repository.find_user_by_email(email)

    if (user && !user.deactivated_at) {
      const token = create_token()

      await auth_repository.create_token({
        token_hash: hash_token(token),
        purpose: "password_reset",
        email,
        user_id: user.id,
        expires_at: expires_in(auth_token_ttl.password_reset)
      })

      if (envs.bun_env !== "production") {
        console.info(
          `Recuperación de contraseña: ${envs.public_app_url}/auth/reset/${token}`
        )
      }
    }

    return { message: error_messages.forgot_sent }
  },

  reset: async (data: ResetDto) => {
    const token = await auth_repository.find_token(
      hash_token(data.token),
      "password_reset"
    )

    if (
      !token ||
      token.used_at ||
      token.revoked_at ||
      token.expires_at.getTime() <= Date.now() ||
      token.user_id === null
    ) {
      throw new ServerError(error_messages.invalid_reset, 410)
    }

    const user_id = token.user_id
    const password_hash = await hash_password(data.password)

    await db.transaction(async (tx) => {
      await auth_repository.update_password(user_id, password_hash, tx)
      await auth_repository.consume_token(token.id, tx)
      await auth_repository.revoke_user_tokens(user_id, "refresh", tx)
    })

    return { message: error_messages.password_updated }
  }
}
