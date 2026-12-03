import { ServerError } from "~/classes/server_error"
import { error_messages } from "~/data/error_messages"
import db from "~/database"
import { hash_password, verify_password } from "~/helpers/crypto"
import {
  auth_repository,
  type session_user
} from "../auth/auth.repository"
import type {
  AccountPassword,
  AccountProfile,
  UserListQuery,
  UserUpdate
} from "./user.dto"
import { user_repository } from "./user.repository"

const get_user = async (id: number) => {
  const user = await user_repository.find(id)

  if (!user) throw new ServerError(error_messages.not_found, 404)

  return user
}

const assert_last_admin = async (
  target: { role: string; deactivated_at: Date | null },
  action: string
) => {
  if (
    target.role === "admin" &&
    !target.deactivated_at &&
    (await auth_repository.count_active_admins()) <= 1
  ) {
    throw new ServerError(error_messages.last_admin, 409)
  }
}

export const user_service = {
  list: async (query: UserListQuery) => {
    const offset = (query.page - 1) * query.limit
    const { data, total } = await user_repository.list({
      ...query,
      offset
    })

    return {
      data,
      count: total,
      limit: query.limit,
      offset,
      is_last_page: offset + data.length >= total
    }
  },

  get: get_user,

  update: async (id: number, data: UserUpdate, actor: session_user) => {
    const target = await get_user(id)

    if (data.role && data.role !== target.role) {
      if (id === actor.id) {
        throw new ServerError(error_messages.self_role, 409)
      }

      await assert_last_admin(target, "update")
    }

    if (data.email) {
      const email = data.email.trim().toLowerCase()
      const existing = await auth_repository.find_user_by_email(email)

      if (existing && existing.id !== id) {
        throw new ServerError(error_messages.email_taken, 409)
      }

      data = { ...data, email }
    }

    if (data.username) {
      const username = data.username.trim().toLowerCase()
      const existing = await auth_repository.find_user_by_username(username)

      if (existing && existing.id !== id) {
        throw new ServerError(error_messages.username_taken, 409)
      }

      data = { ...data, username }
    }

    const app_data: {
      username?: string
      email?: string
      role?: UserUpdate["role"]
    } = {}
    const profile_data: {
      first_name?: string
      last_name?: string
      phone?: string
      email?: string
      address?: string
    } = {}

    if (data.username) app_data.username = data.username
    if (data.email) app_data.email = data.email
    if (data.role) app_data.role = data.role
    if (data.first_name !== undefined) profile_data.first_name = data.first_name
    if (data.last_name !== undefined) profile_data.last_name = data.last_name
    if (data.phone !== undefined) profile_data.phone = data.phone
    if (data.address !== undefined) profile_data.address = data.address
    if (data.email) profile_data.email = data.email

    await db.transaction(async (tx) => {
      if (Object.keys(app_data).length > 0) {
        await user_repository.update_app_user(id, app_data, tx)
      }

      if (Object.keys(profile_data).length > 0) {
        await user_repository.update_profile(target.profile_id, profile_data, tx)
      }
    })

    return await get_user(id)
  },

  toggle: async (id: number, actor: session_user) => {
    const target = await get_user(id)

    if (id === actor.id) {
      throw new ServerError(error_messages.self_deactivate, 409)
    }

    if (!target.deactivated_at) {
      await assert_last_admin(target, "deactivate")
    }

    await user_repository.set_deactivated(
      id,
      target.deactivated_at ? null : new Date()
    )

    return await get_user(id)
  },

  remove: async (id: number, actor: session_user) => {
    const target = await get_user(id)

    if (id === actor.id) {
      throw new ServerError(error_messages.self_deactivate, 409)
    }

    await assert_last_admin(target, "delete")

    if (await user_repository.has_movements(id)) {
      throw new ServerError(error_messages.user_has_movements, 409)
    }

    await user_repository.soft_delete(id)

    return { message: "Usuario dado de baja." }
  },

  profile: get_user,

  update_profile: async (user_id: number, data: AccountProfile) => {
    const target = await get_user(user_id)

    await user_repository.update_profile(target.profile_id, {
      first_name: data.first_name,
      last_name: data.last_name,
      phone: data.phone,
      email: data.email,
      address: data.address
    })

    return await get_user(user_id)
  },

  change_password: async (user_id: number, data: AccountPassword) => {
    const credentials = await user_repository.find_password(user_id)

    if (!credentials) {
      throw new ServerError(error_messages.user_not_found, 404)
    }

    if (
      !(await verify_password(data.current_password, credentials.password))
    ) {
      throw new ServerError(error_messages.wrong_password, 401)
    }

    const password_hash = await hash_password(data.new_password)

    await db.transaction(async (tx) => {
      await auth_repository.update_password(user_id, password_hash, tx)
      await auth_repository.revoke_user_tokens(user_id, "refresh", tx)
    })

    return { message: error_messages.password_updated }
  }
}
