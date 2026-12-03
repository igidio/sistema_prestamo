import {
  and,
  asc,
  count,
  eq,
  gte,
  isNotNull,
  isNull,
  lte,
  ne
} from "drizzle-orm"
import db from "~/database"
import type { db_executor } from "~/database/types"
import { collateral_schema } from "../collateral/collateral.schema"
import { loan_schema } from "../loan/loan.schema"
import { guarantee_type_schema } from "./guarantee_type.schema"
import { guarantee_type_rate_schema } from "./guarantee_type_rate.schema"

export const guarantee_type_repository = {
  list_types: async (active?: "true" | "false") => {
    const conditions = [isNull(guarantee_type_schema.deleted_at)]

    if (active === "true") {
      conditions.push(isNull(guarantee_type_schema.deactivated_at))
    }

    if (active === "false") {
      conditions.push(isNotNull(guarantee_type_schema.deactivated_at))
    }

    return await db
      .select()
      .from(guarantee_type_schema)
      .where(and(...conditions))
      .orderBy(asc(guarantee_type_schema.name))
  },

  list_rates: async (type_id?: number) => {
    const conditions = [isNull(guarantee_type_rate_schema.deleted_at)]

    if (type_id !== undefined) {
      conditions.push(eq(guarantee_type_rate_schema.guarantee_type_id, type_id))
    }

    return await db
      .select()
      .from(guarantee_type_rate_schema)
      .where(and(...conditions))
      .orderBy(asc(guarantee_type_rate_schema.min_months))
  },

  find_type: async (id: number) => {
    const [row] = await db
      .select()
      .from(guarantee_type_schema)
      .where(
        and(
          eq(guarantee_type_schema.id, id),
          isNull(guarantee_type_schema.deleted_at)
        )
      )
      .limit(1)

    return row ?? null
  },

  find_type_by_slug: async (slug: string) => {
    const [row] = await db
      .select({ id: guarantee_type_schema.id })
      .from(guarantee_type_schema)
      .where(eq(guarantee_type_schema.slug, slug))
      .limit(1)

    return row ?? null
  },

  find_rate: async (id: number) => {
    const [row] = await db
      .select()
      .from(guarantee_type_rate_schema)
      .where(
        and(
          eq(guarantee_type_rate_schema.id, id),
          isNull(guarantee_type_rate_schema.deleted_at)
        )
      )
      .limit(1)

    return row ?? null
  },

  find_overlap: async (
    type_id: number,
    min_months: number,
    max_months: number,
    exclude_id?: number
  ) => {
    const conditions = [
      eq(guarantee_type_rate_schema.guarantee_type_id, type_id),
      isNull(guarantee_type_rate_schema.deleted_at),
      lte(guarantee_type_rate_schema.min_months, max_months),
      gte(guarantee_type_rate_schema.max_months, min_months)
    ]

    if (exclude_id !== undefined) {
      conditions.push(ne(guarantee_type_rate_schema.id, exclude_id))
    }

    const [row] = await db
      .select({ id: guarantee_type_rate_schema.id })
      .from(guarantee_type_rate_schema)
      .where(and(...conditions))
      .limit(1)

    return row ?? null
  },

  has_dependencies: async (type_id: number) => {
    const [rates] = await db
      .select({ total: count() })
      .from(guarantee_type_rate_schema)
      .where(
        and(
          eq(guarantee_type_rate_schema.guarantee_type_id, type_id),
          isNull(guarantee_type_rate_schema.deleted_at)
        )
      )

    const [loans] = await db
      .select({ total: count() })
      .from(loan_schema)
      .where(
        and(
          eq(loan_schema.guarantee_type_id, type_id),
          isNull(loan_schema.deleted_at)
        )
      )

    const [collaterals] = await db
      .select({ total: count() })
      .from(collateral_schema)
      .where(
        and(
          eq(collateral_schema.guarantee_type_id, type_id),
          isNull(collateral_schema.deleted_at)
        )
      )

    return (
      (rates?.total ?? 0) + (loans?.total ?? 0) + (collaterals?.total ?? 0) > 0
    )
  },

  has_active_loans: async (type_id: number) => {
    const [row] = await db
      .select({ total: count() })
      .from(loan_schema)
      .where(
        and(
          eq(loan_schema.guarantee_type_id, type_id),
          eq(loan_schema.status, "active"),
          isNull(loan_schema.deleted_at)
        )
      )

    return (row?.total ?? 0) > 0
  },

  create_type: async (
    data: typeof guarantee_type_schema.$inferInsert,
    executor: db_executor = db
  ) => {
    const [row] = await executor
      .insert(guarantee_type_schema)
      .values(data)
      .returning({ id: guarantee_type_schema.id })

    return row
  },

  update_type: async (
    id: number,
    data: Partial<typeof guarantee_type_schema.$inferInsert>,
    executor: db_executor = db
  ) => {
    await executor
      .update(guarantee_type_schema)
      .set(data)
      .where(eq(guarantee_type_schema.id, id))
  },

  set_deactivated: async (id: number, value: Date | null) => {
    await db
      .update(guarantee_type_schema)
      .set({ deactivated_at: value })
      .where(eq(guarantee_type_schema.id, id))
  },

  soft_delete: async (id: number) => {
    await db
      .update(guarantee_type_schema)
      .set({ deleted_at: new Date() })
      .where(eq(guarantee_type_schema.id, id))
  },

  create_rate: async (
    data: typeof guarantee_type_rate_schema.$inferInsert,
    executor: db_executor = db
  ) => {
    const [row] = await executor
      .insert(guarantee_type_rate_schema)
      .values(data)
      .returning({ id: guarantee_type_rate_schema.id })

    return row
  },

  update_rate: async (
    id: number,
    data: Partial<typeof guarantee_type_rate_schema.$inferInsert>,
    executor: db_executor = db
  ) => {
    await executor
      .update(guarantee_type_rate_schema)
      .set(data)
      .where(eq(guarantee_type_rate_schema.id, id))
  },

  soft_delete_rate: async (id: number) => {
    await db
      .update(guarantee_type_rate_schema)
      .set({ deleted_at: new Date() })
      .where(eq(guarantee_type_rate_schema.id, id))
  }
}
