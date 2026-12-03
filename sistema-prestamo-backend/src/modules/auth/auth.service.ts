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
  InvitationDto,
  LoginDto,
  LogoutDto,
  RefreshDto,
  ResetDto,
  SignupDto
} from "./auth.dto"
import { auth_repository, type session_user } from "./auth.repository"

const expires_in = (seconds: number) => new Date(Date.now() + seconds * 1000)

const refresh_reuse_grace_ms = 60 * 1000

const issue_session = async (user: session_user) => {
  const access_token = await sign_access_token({
    id: user.id,
    username: user.username,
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
    username: user.username,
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

const load_invitation = async (token: string) => {
  const invitation = await auth_repository.find_token(
    hash_token(token),
    "invitation"
  )

  if (!invitation) {
    throw new ServerError(error_messages.invalid_invitation, 410)
  }

  if (invitation.used_at) {
    throw new ServerError(error_messages.invitation_used, 409)
  }

  if (invitation.revoked_at) {
    throw new ServerError(error_messages.invitation_revoked, 410)
  }

  if (invitation.expires_at.getTime() <= Date.now()) {
    throw new ServerError(error_messages.invalid_invitation, 410)
  }

  if (!invitation.email || !invitation.role) {
    throw new ServerError(error_messages.invalid_invitation, 410)
  }

  return invitation
}

const username_base = (email: string) => {
  const candidate = email
    .split("@")[0]
    ?.toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 50)

  return candidate && candidate.length >= 3 ? candidate : "usuario"
}

const build_username = async (email: string) => {
  const base = username_base(email)
  let candidate = base
  let suffix = 1

  while (await auth_repository.find_user_by_username(candidate)) {
    candidate = `${base}${suffix}`
    suffix += 1
  }

  return candidate
}

export const auth_service = {
  find_authenticated: async (id: number) =>
    await auth_repository.find_session_user(id),

  login: async (data: LoginDto) => {
    const identifier = data.identifier.trim().toLowerCase()
    const user = await auth_repository.find_user_by_identifier(identifier)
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

  invite: async (data: InvitationDto, created_by_id: number) => {
    const email = data.email.trim().toLowerCase()

    if (await auth_repository.email_exists(email)) {
      throw new ServerError(error_messages.email_taken, 409)
    }

    if (await auth_repository.find_pending_invitation(email)) {
      throw new ServerError(error_messages.invitation_exists, 409)
    }

    const token = create_token()
    const expires_at = expires_in(auth_token_ttl.invitation)
    const created = await auth_repository.create_token({
      token_hash: hash_token(token),
      purpose: "invitation",
      email,
      role: data.role,
      created_by_id,
      expires_at
    })

    if (!created) {
      throw new ServerError(error_messages.internal_error, 500)
    }

    return {
      id: created.id,
      email,
      role: data.role,
      expires_at,
      invitation_url: `${envs.public_app_url}/auth/signup/${token}`
    }
  },

  list_invitations: async () => {
    const rows = await auth_repository.list_invitations()
    const now = Date.now()

    return rows.map((row) => ({
      ...row,
      status: row.used_at
        ? "used"
        : row.revoked_at
          ? "revoked"
          : row.expires_at.getTime() <= now
            ? "expired"
            : "pending"
    }))
  },

  revoke_invitation: async (id: number) => {
    const invitation = await auth_repository.find_invitation(id)

    if (!invitation) {
      throw new ServerError(error_messages.not_found, 404)
    }

    if (invitation.used_at) {
      throw new ServerError(error_messages.invitation_used, 409)
    }

    if (invitation.revoked_at) {
      throw new ServerError(error_messages.invitation_revoked, 409)
    }

    if (invitation.expires_at.getTime() <= Date.now()) {
      throw new ServerError(error_messages.invalid_invitation, 410)
    }

    await auth_repository.revoke_invitation(id)

    return { message: "Invitación anulada." }
  },

  validate_invitation: async (token: string) => {
    const invitation = await load_invitation(token)

    if (!invitation.email || !invitation.role) {
      throw new ServerError(error_messages.invalid_invitation, 410)
    }

    return {
      email: invitation.email,
      role: invitation.role,
      expires_at: invitation.expires_at
    }
  },

  signup: async (data: SignupDto) => {
    const invitation = await load_invitation(data.token)
    const email = invitation.email
    const role = invitation.role

    if (!email || !role) {
      throw new ServerError(error_messages.invalid_invitation, 410)
    }

    if (await auth_repository.email_exists(email)) {
      throw new ServerError(error_messages.email_taken, 409)
    }

    if (
      await auth_repository.find_profile_by_document(data.ci, data.ci_ext)
    ) {
      throw new ServerError(error_messages.ci_taken, 409)
    }

    const password_hash = await hash_password(data.password)
    const username = await build_username(email)

    const created = await db.transaction(async (tx) => {
      const profile = await auth_repository.create_profile(
        {
          ci: data.ci,
          ci_ext: data.ci_ext,
          first_name: data.first_name,
          last_name: data.last_name,
          phone: data.phone,
          email,
          address: data.address ?? null
        },
        tx
      )

      if (!profile) {
        throw new ServerError(error_messages.internal_error, 500)
      }

      const user = await auth_repository.create_user(
        {
          profile_id: profile.id,
          username,
          email,
          password: password_hash,
          role
        },
        tx
      )

      if (!user) {
        throw new ServerError(error_messages.internal_error, 500)
      }

      await auth_repository.consume_token(invitation.id, tx, user.id)

      return user
    })

    const session_user = await auth_repository.find_session_user(created.id)

    if (!session_user) {
      throw new ServerError(error_messages.user_not_found, 404)
    }

    const tokens = await issue_session(session_user)
    const me = await build_me(session_user.id)

    return { ...tokens, user: me }
  },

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
