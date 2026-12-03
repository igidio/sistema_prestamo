import {
  bigint,
  numeric,
  pgTable,
  smallint,
  timestamp,
  uniqueIndex
} from "drizzle-orm/pg-core"
import { guarantee_type_schema } from "./guarantee_type.schema"

export const guarantee_type_rate_schema = pgTable(
  "guarantee_type_rate",
  {
    id: bigint("id", { mode: "number" }).generatedByDefaultAsIdentity().primaryKey(),
    guarantee_type_id: bigint("guarantee_type_id", { mode: "number" })
      .notNull()
      .references(() => guarantee_type_schema.id, {
        onDelete: "restrict",
        onUpdate: "cascade"
      }),
    min_months: smallint("min_months").notNull(),
    max_months: smallint("max_months").notNull(),
    monthly_rate: numeric("monthly_rate", { precision: 5, scale: 2 }).notNull(),
    deactivated_at: timestamp("deactivated_at", { withTimezone: true }),
    deleted_at: timestamp("deleted_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date())
  },
  (table) => [
    uniqueIndex("uq_rate_type_range").on(
      table.guarantee_type_id,
      table.min_months,
      table.max_months
    )
  ]
)

export type guarantee_type_rate_select = typeof guarantee_type_rate_schema.$inferSelect
export type guarantee_type_rate_insert = typeof guarantee_type_rate_schema.$inferInsert
