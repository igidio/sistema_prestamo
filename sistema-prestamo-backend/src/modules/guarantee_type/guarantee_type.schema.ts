import {
  bigint,
  numeric,
  pgTable,
  smallint,
  timestamp,
  varchar
} from "drizzle-orm/pg-core"

export const guarantee_type_schema = pgTable("guarantee_type", {
  id: bigint("id", { mode: "number" }).generatedByDefaultAsIdentity().primaryKey(),
  slug: varchar("slug", { length: 30 }).notNull().unique(),
  name: varchar("name", { length: 80 }).notNull(),
  max_amount: numeric("max_amount", { precision: 14, scale: 2 }).notNull().default("0"),
  max_loan_percentage: numeric("max_loan_percentage", { precision: 5, scale: 2 })
    .notNull()
    .default("60"),
  suggested_monthly_rate: numeric("suggested_monthly_rate", { precision: 5, scale: 2 }).notNull(),
  late_daily_rate: numeric("late_daily_rate", { precision: 6, scale: 3 }).notNull(),
  late_fee_cap_percent: numeric("late_fee_cap_percent", { precision: 5, scale: 2 })
    .notNull()
    .default("30"),
  auction_after_days: smallint("auction_after_days").notNull().default(30),
  description: varchar("description", { length: 200 }),
  deactivated_at: timestamp("deactivated_at", { withTimezone: true }),
  deleted_at: timestamp("deleted_at", { withTimezone: true }),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date())
})

export type guarantee_type_select = typeof guarantee_type_schema.$inferSelect
export type guarantee_type_insert = typeof guarantee_type_schema.$inferInsert
