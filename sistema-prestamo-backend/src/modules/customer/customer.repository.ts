import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  isNotNull,
  isNull,
  or
} from "drizzle-orm"
import db from "~/database"
import type { db_executor } from "~/database/types"
import { collateral_schema } from "../collateral/collateral.schema"
import { loan_schema } from "../loan/loan.schema"
import { payment_schema } from "../payment/payment.schema"
import { profile_schema } from "../profile/profile.schema"
import {
  customer_schema,
  v_customer_stats,
  v_loan_balance
} from "./customer.schema"
import { reference_schema } from "../reference/reference.schema"

const customer_columns = {
  id: customer_schema.id,
  profile_id: customer_schema.profile_id,
  notes: customer_schema.notes,
  deactivated_at: customer_schema.deactivated_at,
  created_at: customer_schema.created_at,
  ci: profile_schema.ci,
  ci_ext: profile_schema.ci_ext,
  first_name: profile_schema.first_name,
  last_name: profile_schema.last_name,
  phone: profile_schema.phone,
  email: profile_schema.email,
  address: profile_schema.address,
  profile_deactivated_at: profile_schema.deactivated_at,
  loan_count: v_customer_stats.loan_count,
  overdue_loan_count: v_customer_stats.overdue_loan_count,
  max_days_overdue: v_customer_stats.max_days_overdue,
  has_overdue_loan: v_customer_stats.has_overdue_loan,
  credit_rating: v_customer_stats.credit_rating
}

const base_query = () =>
  db
    .select(customer_columns)
    .from(customer_schema)
    .innerJoin(
      profile_schema,
      eq(profile_schema.id, customer_schema.profile_id)
    )
    .innerJoin(
      v_customer_stats,
      eq(v_customer_stats.customer_id, customer_schema.id)
    )

export const customer_repository = {
  list: async (filters: {
    q?: string
    rating?: string
    active?: "true" | "false"
    limit: number
    offset: number
  }) => {
    const conditions = [isNull(customer_schema.deleted_at)]

    if (filters.q) {
      const term = `%${filters.q}%`
      const search = or(
        ilike(profile_schema.ci, term),
        ilike(profile_schema.first_name, term),
        ilike(profile_schema.last_name, term),
        ilike(profile_schema.phone, term)
      )

      if (search) conditions.push(search)
    }

    if (filters.rating) {
      conditions.push(eq(v_customer_stats.credit_rating, filters.rating))
    }

    if (filters.active === "true") {
      conditions.push(isNull(customer_schema.deactivated_at))
    }

    if (filters.active === "false") {
      conditions.push(isNotNull(customer_schema.deactivated_at))
    }

    const where = and(...conditions)

    const data = await base_query()
      .where(where)
      .orderBy(asc(profile_schema.last_name), asc(profile_schema.first_name))
      .limit(filters.limit)
      .offset(filters.offset)

    const [total] = await db
      .select({ total: count() })
      .from(customer_schema)
      .innerJoin(
        profile_schema,
        eq(profile_schema.id, customer_schema.profile_id)
      )
      .innerJoin(
        v_customer_stats,
        eq(v_customer_stats.customer_id, customer_schema.id)
      )
      .where(where)

    return { data, total: total?.total ?? 0 }
  },

  find: async (id: number) => {
    const [row] = await base_query()
      .where(
        and(
          eq(customer_schema.id, id),
          isNull(customer_schema.deleted_at)
        )
      )
      .limit(1)

    return row ?? null
  },

  find_by_profile_id: async (profile_id: number) => {
    const [row] = await db
      .select({ id: customer_schema.id })
      .from(customer_schema)
      .where(
        and(
          eq(customer_schema.profile_id, profile_id),
          isNull(customer_schema.deleted_at)
        )
      )
      .limit(1)

    return row ?? null
  },

  find_profile: async (id: number) => {
    const [row] = await db
      .select()
      .from(profile_schema)
      .where(
        and(eq(profile_schema.id, id), isNull(profile_schema.deleted_at))
      )
      .limit(1)

    return row ?? null
  },

  create_customer: async (
    data: typeof customer_schema.$inferInsert,
    executor: db_executor = db
  ) => {
    const [row] = await executor
      .insert(customer_schema)
      .values(data)
      .returning({ id: customer_schema.id })

    return row
  },

  update_customer: async (
    id: number,
    data: Partial<typeof customer_schema.$inferInsert>,
    executor: db_executor = db
  ) => {
    await executor
      .update(customer_schema)
      .set(data)
      .where(eq(customer_schema.id, id))
  },

  update_profile: async (
    id: number,
    data: Partial<typeof profile_schema.$inferInsert>,
    executor: db_executor = db
  ) => {
    await executor
      .update(profile_schema)
      .set(data)
      .where(eq(profile_schema.id, id))
  },

  set_deactivated: async (id: number, value: Date | null) => {
    await db
      .update(customer_schema)
      .set({ deactivated_at: value })
      .where(eq(customer_schema.id, id))
  },

  soft_delete: async (id: number) => {
    await db
      .update(customer_schema)
      .set({ deleted_at: new Date() })
      .where(eq(customer_schema.id, id))
  },

  has_loans: async (id: number) => {
    const [row] = await db
      .select({ total: count() })
      .from(loan_schema)
      .where(
        and(
          eq(loan_schema.customer_id, id),
          isNull(loan_schema.deleted_at)
        )
      )

    return (row?.total ?? 0) > 0
  },

  has_references: async (id: number) => {
    const [row] = await db
      .select({ total: count() })
      .from(reference_schema)
      .where(
        and(
          eq(reference_schema.customer_id, id),
          isNull(reference_schema.deleted_at)
        )
      )

    return (row?.total ?? 0) > 0
  },

  list_references: async (customer_id: number) => {
    return await db
      .select({
        id: reference_schema.id,
        customer_id: reference_schema.customer_id,
        profile_id: reference_schema.profile_id,
        relationship: reference_schema.relationship,
        notes: reference_schema.notes,
        deactivated_at: reference_schema.deactivated_at,
        ci: profile_schema.ci,
        ci_ext: profile_schema.ci_ext,
        first_name: profile_schema.first_name,
        last_name: profile_schema.last_name,
        phone: profile_schema.phone
      })
      .from(reference_schema)
      .innerJoin(
        profile_schema,
        eq(profile_schema.id, reference_schema.profile_id)
      )
      .where(
        and(
          eq(reference_schema.customer_id, customer_id),
          isNull(reference_schema.deleted_at)
        )
      )
      .orderBy(asc(profile_schema.last_name))
  },

  find_reference: async (id: number, customer_id: number) => {
    const [row] = await db
      .select()
      .from(reference_schema)
      .where(
        and(
          eq(reference_schema.id, id),
          eq(reference_schema.customer_id, customer_id),
          isNull(reference_schema.deleted_at)
        )
      )
      .limit(1)

    return row ?? null
  },

  find_reference_by_profile: async (
    customer_id: number,
    profile_id: number
  ) => {
    const [row] = await db
      .select({ id: reference_schema.id })
      .from(reference_schema)
      .where(
        and(
          eq(reference_schema.customer_id, customer_id),
          eq(reference_schema.profile_id, profile_id),
          isNull(reference_schema.deleted_at)
        )
      )
      .limit(1)

    return row ?? null
  },

  create_reference: async (
    data: typeof reference_schema.$inferInsert,
    executor: db_executor = db
  ) => {
    const [row] = await executor
      .insert(reference_schema)
      .values(data)
      .returning({ id: reference_schema.id })

    return row
  },

  update_reference: async (
    id: number,
    data: Partial<typeof reference_schema.$inferInsert>
  ) => {
    await db
      .update(reference_schema)
      .set(data)
      .where(eq(reference_schema.id, id))
  },

  history_loans: async (customer_id: number) => {
    return await db
      .select()
      .from(v_loan_balance)
      .where(eq(v_loan_balance.customer_id, customer_id))
      .orderBy(desc(v_loan_balance.start_date))
  },

  history_payments: async (customer_id: number) => {
    return await db
      .select({
        id: payment_schema.id,
        loan_id: payment_schema.loan_id,
        amount: payment_schema.amount,
        method: payment_schema.method,
        kind: payment_schema.kind,
        paid_at: payment_schema.paid_at,
        notes: payment_schema.notes
      })
      .from(payment_schema)
      .innerJoin(loan_schema, eq(loan_schema.id, payment_schema.loan_id))
      .where(
        and(
          eq(loan_schema.customer_id, customer_id),
          isNull(payment_schema.deleted_at)
        )
      )
      .orderBy(desc(payment_schema.paid_at))
  },

  history_collaterals: async (customer_id: number) => {
    return await db
      .select({
        id: collateral_schema.id,
        loan_id: collateral_schema.loan_id,
        description: collateral_schema.description,
        custody_status: collateral_schema.custody_status,
        appraised_value: collateral_schema.appraised_value,
        received_at: collateral_schema.received_at,
        returned_at: collateral_schema.returned_at
      })
      .from(collateral_schema)
      .innerJoin(loan_schema, eq(loan_schema.id, collateral_schema.loan_id))
      .where(
        and(
          eq(loan_schema.customer_id, customer_id),
          isNull(collateral_schema.deleted_at)
        )
      )
      .orderBy(desc(collateral_schema.received_at))
  }
}
