import {
  bigint,
  boolean,
  date,
  integer,
  numeric,
  pgTable,
  pgView,
  smallint,
  text,
  timestamp
} from "drizzle-orm/pg-core"
import { profile_schema } from "../profile/profile.schema"

export const customer_schema = pgTable("customer", {
  id: bigint("id", { mode: "number" }).generatedByDefaultAsIdentity().primaryKey(),
  profile_id: bigint("profile_id", { mode: "number" })
    .notNull()
    .unique()
    .references(() => profile_schema.id, { onDelete: "restrict", onUpdate: "cascade" }),
  notes: text("notes"),
  deactivated_at: timestamp("deactivated_at", { withTimezone: true }),
  deleted_at: timestamp("deleted_at", { withTimezone: true }),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date())
})

export type customer_select = typeof customer_schema.$inferSelect
export type customer_insert = typeof customer_schema.$inferInsert

export const v_customer_stats = pgView("v_customer_stats", {
  customer_id: bigint("customer_id", { mode: "number" }),
  loan_count: bigint("loan_count", { mode: "number" }),
  overdue_loan_count: bigint("overdue_loan_count", { mode: "number" }),
  max_days_overdue: integer("max_days_overdue"),
  has_overdue_loan: boolean("has_overdue_loan"),
  credit_rating: text("credit_rating")
}).existing()

export const v_loan_balance = pgView("v_loan_balance", {
  loan_id: bigint("loan_id", { mode: "number" }),
  customer_id: bigint("customer_id", { mode: "number" }),
  status: text("status"),
  amount: numeric("amount"),
  total_to_pay: numeric("total_to_pay"),
  capital_paid: numeric("capital_paid"),
  interest_paid: numeric("interest_paid"),
  capital_outstanding: numeric("capital_outstanding"),
  interest_outstanding: numeric("interest_outstanding"),
  late_fee_due: numeric("late_fee_due"),
  balance: numeric("balance"),
  days_overdue: integer("days_overdue"),
  is_overdue: boolean("is_overdue"),
  start_date: date("start_date", { mode: "string" }),
  due_date: date("due_date", { mode: "string" }),
  term_months: smallint("term_months"),
  monthly_rate: numeric("monthly_rate")
}).existing()
