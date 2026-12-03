import { and, eq, isNull } from "drizzle-orm"
import type { user_role } from "~/auth/permissions"
import db from "~/database"
import type { db_executor } from "~/database/types"
import { app_user_schema } from "../user/app_user.schema"
import { profile_schema } from "../profile/profile.schema"
import { auth_token_schema } from "./auth_token.schema"

export type token_purpose = "invitation" | "password_reset" | "refresh"

export type session_user = {
  id: number
  profile_id: number
  email: string
  role: user_role
  deactivated_at: Date | null
}

const session_columns = {
  id: app_user_schema.id,
  profile_id: app_user_schema.profile_id,
  email: app_user_schema.email,
  role: app_user_schema.role,
  deactivated_at: app_user_schema.deactivated_at
}

export const auth_repository = {
  find_user_by_email: async (email: string) => {
    const [row] = await db
      .select({ ...session_columns, password: app_user_schema.password })
      .from(app_user_schema)
      .where(
        and(eq(app_user_schema.email, email), isNull(app_user_schema.deleted_at))
      )
      .limit(1)

    return row ?? null
  },

  find_session_user: async (id: number): Promise<session_user | null> => {
    const [row] = await db
      .select(session_columns)
      .from(app_user_schema)
      .where(
        and(eq(app_user_schema.id, id), isNull(app_user_schema.deleted_at))
      )
      .limit(1)

    return row ?? null
  },

  find_user_profile: async (user_id: number) => {
    const [row] = await db
      .select({
        ...session_columns,
        ci: profile_schema.ci,
        ci_ext: profile_schema.ci_ext,
        first_name: profile_schema.first_name,
        last_name: profile_schema.last_name,
        phone: profile_schema.phone,
        profile_email: profile_schema.email,
        address: profile_schema.address
      })
      .from(app_user_schema)
      .innerJoin(profile_schema, eq(profile_schema.id, app_user_schema.profile_id))
      .where(
        and(
          eq(app_user_schema.id, user_id),
          isNull(app_user_schema.deleted_at),
          isNull(profile_schema.deleted_at)
        )
      )
      .limit(1)

    return row ?? null
  },

  find_token: async (token_hash: string, purpose: token_purpose) => {
    const [row] = await db
      .select()
      .from(auth_token_schema)
      .where(
        and(
          eq(auth_token_schema.token_hash, token_hash),
          eq(auth_token_schema.purpose, purpose)
        )
      )
      .limit(1)

    return row ?? null
  },

  create_token: async (
    data: typeof auth_token_schema.$inferInsert,
    executor: db_executor = db
  ) => {
    const [row] = await executor
      .insert(auth_token_schema)
      .values(data)
      .returning({ id: auth_token_schema.id })

    return row
  },

  consume_token: async (id: number, executor: db_executor = db) => {
    await executor
      .update(auth_token_schema)
      .set({ used_at: new Date() })
      .where(eq(auth_token_schema.id, id))
  },

  revoke_token: async (token_hash: string) => {
    await db
      .update(auth_token_schema)
      .set({ revoked_at: new Date() })
      .where(
        and(
          eq(auth_token_schema.token_hash, token_hash),
          isNull(auth_token_schema.revoked_at)
        )
      )
  },

  revoke_user_tokens: async (
    user_id: number,
    purpose: token_purpose,
    executor: db_executor = db
  ) => {
    await executor
      .update(auth_token_schema)
      .set({ revoked_at: new Date() })
      .where(
        and(
          eq(auth_token_schema.user_id, user_id),
          eq(auth_token_schema.purpose, purpose),
          isNull(auth_token_schema.revoked_at)
        )
      )
  },

  update_password: async (
    user_id: number,
    password_hash: string,
    executor: db_executor = db
  ) => {
    await executor
      .update(app_user_schema)
      .set({ password: password_hash })
      .where(eq(app_user_schema.id, user_id))
  }
}
