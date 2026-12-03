import {
  bigint,
  date,
  index,
  integer,
  numeric,
  pgTable,
  pgView,
  smallint,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { loan_schema } from "./loan.schema";

export const installment_schema = pgTable(
  "installment",
  {
    id: bigint("id", { mode: "number" })
      .generatedByDefaultAsIdentity()
      .primaryKey(),
    loan_id: bigint("loan_id", { mode: "number" })
      .notNull()
      .references(() => loan_schema.id, {
        onDelete: "restrict",
        onUpdate: "cascade",
      }),
    number: smallint("number").notNull(),
    due_date: date("due_date", { mode: "string" }).notNull(),
    capital_due: numeric("capital_due", { precision: 14, scale: 2 }).notNull(),
    interest_due: numeric("interest_due", {
      precision: 14,
      scale: 2,
    }).notNull(),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    deleted_at: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("uq_installment_number").on(table.loan_id, table.number),
    index("idx_installment_due").on(table.due_date),
  ],
);

export type installment_select = typeof installment_schema.$inferSelect;
export type installment_insert = typeof installment_schema.$inferInsert;

export const v_installment_status = pgView("v_installment_status", {
  installment_id: bigint("installment_id", { mode: "number" }),
  loan_id: bigint("loan_id", { mode: "number" }),
  number: smallint("number"),
  due_date: date("due_date", { mode: "string" }),
  capital_due: numeric("capital_due"),
  interest_due: numeric("interest_due"),
  capital_paid: numeric("capital_paid"),
  interest_paid: numeric("interest_paid"),
  capital_outstanding: numeric("capital_outstanding"),
  interest_outstanding: numeric("interest_outstanding"),
  days_overdue: integer("days_overdue"),
  late_fee: numeric("late_fee"),
  status: text("status"),
}).existing();
