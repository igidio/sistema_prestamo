import { and, count, desc, eq, gt, isNull, or } from "drizzle-orm"
import type { user_role } from "~/auth/permissions"
import db from "~/database"
import { document_extension_values } from "~/database/enums"
import type { db_executor } from "~/database/types"
import { app_user_schema } from "../user/app_user.schema"
import { profile_schema } from "../profile/profile.schema"
import { auth_token_schema } from "./auth_token.schema"

type document_extension = (typeof document_extension_values)[number]

export type token_purpose = "invitation" | "password_reset" | "refresh"

export type session_user = {
  id: number
  profile_id: number
  username: string
  email: string
  role: user_role
  deactivated_at: Date | null
}

const session_columns = {
  id: app_user_schema.id,
  profile_id: app_user_schema.profile_id,
  username: app_user_schema.username,
  email: app_user_schema.email,
  role: app_user_schema.role,
  deactivated_at: app_user_schema.deactivated_at
}

export const auth_repository = {
  find_user_by_identifier: async (identifier: string) => {
    const [row] = await db
      .select({ ...session_columns, password: app_user_schema.password })
      .from(app_user_schema)
      .where(
        and(
          or(
            eq(app_user_schema.email, identifier),
            eq(app_user_schema.username, identifier)
          ),
          isNull(app_user_schema.deleted_at)
        )
      )
      .limit(1)

    return row ?? null
  },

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

  consume_token: async (
    id: number,
    executor: db_executor = db,
    user_id: number | null = null
  ) => {
    await executor
      .update(auth_token_schema)
      .set({
        used_at: new Date(),
        ...(user_id !== null && { user_id })
      })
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
  },

  find_user_credentials: async (user_id: number) => {
    const [row] = await db
      .select({
        id: app_user_schema.id,
        password: app_user_schema.password
      })
      .from(app_user_schema)
      .where(
        and(
          eq(app_user_schema.id, user_id),
          isNull(app_user_schema.deleted_at)
        )
      )
      .limit(1)

    return row ?? null
  },

  email_exists: async (email: string) => {
    const [row] = await db
      .select({ id: app_user_schema.id })
      .from(app_user_schema)
      .where(eq(app_user_schema.email, email))
      .limit(1)

    return row !== undefined
  },

  find_user_by_username: async (username: string) => {
    const [row] = await db
      .select({ id: app_user_schema.id })
      .from(app_user_schema)
      .where(eq(app_user_schema.username, username))
      .limit(1)

    return row ?? null
  },

  find_pending_invitation: async (email: string) => {
    const [row] = await db
      .select({ id: auth_token_schema.id })
      .from(auth_token_schema)
      .where(
        and(
          eq(auth_token_schema.email, email),
          eq(auth_token_schema.purpose, "invitation"),
          isNull(auth_token_schema.used_at),
          isNull(auth_token_schema.revoked_at),
          gt(auth_token_schema.expires_at, new Date())
        )
      )
      .limit(1)

    return row ?? null
  },

  list_invitations: async () => {
    return await db
      .select({
        id: auth_token_schema.id,
        email: auth_token_schema.email,
        role: auth_token_schema.role,
        expires_at: auth_token_schema.expires_at,
        used_at: auth_token_schema.used_at,
        revoked_at: auth_token_schema.revoked_at,
        created_at: auth_token_schema.created_at
      })
      .from(auth_token_schema)
      .where(eq(auth_token_schema.purpose, "invitation"))
      .orderBy(desc(auth_token_schema.created_at))
  },

  find_invitation: async (id: number) => {
    const [row] = await db
      .select()
      .from(auth_token_schema)
      .where(
        and(
          eq(auth_token_schema.id, id),
          eq(auth_token_schema.purpose, "invitation")
        )
      )
      .limit(1)

    return row ?? null
  },

  revoke_invitation: async (id: number) => {
    await db
      .update(auth_token_schema)
      .set({ revoked_at: new Date() })
      .where(eq(auth_token_schema.id, id))
  },

  count_active_admins: async () => {
    const [row] = await db
      .select({ total: count() })
      .from(app_user_schema)
      .where(
        and(
          eq(app_user_schema.role, "admin"),
          isNull(app_user_schema.deactivated_at),
          isNull(app_user_schema.deleted_at)
        )
      )

    return row?.total ?? 0
  },

  find_profile_by_document: async (ci: string, ci_ext: document_extension) => {
    const [row] = await db
      .select({ id: profile_schema.id })
      .from(profile_schema)
      .where(
        and(
          eq(profile_schema.ci, ci),
          eq(profile_schema.ci_ext, ci_ext),
          isNull(profile_schema.deleted_at)
        )
      )
      .limit(1)

    return row ?? null
  },

  create_profile: async (
    data: typeof profile_schema.$inferInsert,
    executor: db_executor = db
  ) => {
    const [row] = await executor
      .insert(profile_schema)
      .values(data)
      .returning({ id: profile_schema.id })

    return row
  },

  create_user: async (
    data: typeof app_user_schema.$inferInsert,
    executor: db_executor = db
  ) => {
    const [row] = await executor
      .insert(app_user_schema)
      .values(data)
      .returning({ id: app_user_schema.id })

    return row
  }
}
