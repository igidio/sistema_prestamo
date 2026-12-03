import {
  bigint,
  date,
  index,
  numeric,
  pgTable,
  smallint,
  timestamp,
  uniqueIndex
} from "drizzle-orm/pg-core"
import { loan_schema } from "./loan.schema"

export const installment_schema = pgTable(
  "installment",
  {
    id: bigint("id", { mode: "number" }).generatedByDefaultAsIdentity().primaryKey(),
    loan_id: bigint("loan_id", { mode: "number" })
      .notNull()
      .references(() => loan_schema.id, { onDelete: "restrict", onUpdate: "cascade" }),
    number: smallint("number").notNull(),
    due_date: date("due_date", { mode: "string" }).notNull(),
    capital_due: numeric("capital_due", { precision: 14, scale: 2 }).notNull(),
    interest_due: numeric("interest_due", { precision: 14, scale: 2 }).notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    deleted_at: timestamp("deleted_at", { withTimezone: true })
  },
  (table) => [
    uniqueIndex("uq_installment_number").on(table.loan_id, table.number),
    index("idx_installment_due").on(table.due_date)
  ]
)

export type installment_select = typeof installment_schema.$inferSelect
export type installment_insert = typeof installment_schema.$inferInsert
