import { and, asc, count, eq, ilike, isNotNull, isNull, or } from "drizzle-orm"
import type { user_role } from "~/auth/permissions"
import db from "~/database"
import type { db_executor } from "~/database/types"
import { loan_schema } from "../loan/loan.schema"
import { payment_schema } from "../payment/payment.schema"
import { profile_schema } from "../profile/profile.schema"
import { app_user_schema } from "./app_user.schema"

const user_columns = {
  id: app_user_schema.id,
  profile_id: app_user_schema.profile_id,
  username: app_user_schema.username,
  email: app_user_schema.email,
  role: app_user_schema.role,
  deactivated_at: app_user_schema.deactivated_at,
  created_at: app_user_schema.created_at,
  first_name: profile_schema.first_name,
  last_name: profile_schema.last_name,
  ci: profile_schema.ci,
  ci_ext: profile_schema.ci_ext,
  phone: profile_schema.phone,
  profile_email: profile_schema.email,
  address: profile_schema.address
}

export type user_row = NonNullable<Awaited<ReturnType<typeof find_user>>>

const find_user = async (id: number) => {
  const [row] = await db
    .select(user_columns)
    .from(app_user_schema)
    .innerJoin(profile_schema, eq(profile_schema.id, app_user_schema.profile_id))
    .where(
      and(eq(app_user_schema.id, id), isNull(app_user_schema.deleted_at))
    )
    .limit(1)

  return row ?? null
}

export const user_repository = {
  list: async (filters: {
    q?: string
    role?: user_role
    active?: "true" | "false"
    limit: number
    offset: number
  }) => {
    const conditions = [isNull(app_user_schema.deleted_at)]

    if (filters.q) {
      const term = `%${filters.q}%`
      const search = or(
        ilike(profile_schema.first_name, term),
        ilike(profile_schema.last_name, term),
        ilike(app_user_schema.username, term),
        ilike(app_user_schema.email, term),
        ilike(profile_schema.ci, term)
      )

      if (search) conditions.push(search)
    }

    if (filters.role) {
      conditions.push(eq(app_user_schema.role, filters.role))
    }

    if (filters.active === "true") {
      conditions.push(isNull(app_user_schema.deactivated_at))
    }

    if (filters.active === "false") {
      conditions.push(isNotNull(app_user_schema.deactivated_at))
    }

    const where = and(...conditions)

    const [total] = await db
      .select({ total: count() })
      .from(app_user_schema)
      .innerJoin(profile_schema, eq(profile_schema.id, app_user_schema.profile_id))
      .where(where)

    const data = await db
      .select(user_columns)
      .from(app_user_schema)
      .innerJoin(profile_schema, eq(profile_schema.id, app_user_schema.profile_id))
      .where(where)
      .orderBy(asc(profile_schema.last_name), asc(profile_schema.first_name))
      .limit(filters.limit)
      .offset(filters.offset)

    return { data, total: total?.total ?? 0 }
  },

  find: find_user,

  find_password: async (id: number) => {
    const [row] = await db
      .select({ password: app_user_schema.password })
      .from(app_user_schema)
      .where(
        and(eq(app_user_schema.id, id), isNull(app_user_schema.deleted_at))
      )
      .limit(1)

    return row ?? null
  },

  update_app_user: async (
    id: number,
    data: { username?: string; email?: string; role?: user_role },
    executor: db_executor = db
  ) => {
    await executor
      .update(app_user_schema)
      .set(data)
      .where(eq(app_user_schema.id, id))
  },

  update_profile: async (
    profile_id: number,
    data: {
      first_name?: string
      last_name?: string
      phone?: string
      email?: string
      address?: string
    },
    executor: db_executor = db
  ) => {
    await executor
      .update(profile_schema)
      .set(data)
      .where(eq(profile_schema.id, profile_id))
  },

  set_deactivated: async (id: number, value: Date | null) => {
    await db
      .update(app_user_schema)
      .set({ deactivated_at: value })
      .where(eq(app_user_schema.id, id))
  },

  soft_delete: async (id: number) => {
    await db
      .update(app_user_schema)
      .set({ deleted_at: new Date() })
      .where(eq(app_user_schema.id, id))
  },

  has_movements: async (id: number) => {
    const [loans] = await db
      .select({ total: count() })
      .from(loan_schema)
      .where(eq(loan_schema.advisor_id, id))

    const [payments] = await db
      .select({ total: count() })
      .from(payment_schema)
      .where(eq(payment_schema.cashier_id, id))

    return (loans?.total ?? 0) + (payments?.total ?? 0) > 0
  }
}
