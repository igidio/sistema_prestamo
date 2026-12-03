import {
  bigint,
  date,
  index,
  numeric,
  pgTable,
  smallint,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { loan_status_enum, payment_modality_enum } from "../../database/enums";
import { app_user_schema } from "../user/app_user.schema";
import { customer_schema } from "../customer/customer.schema";
import { guarantee_type_schema } from "../guarantee_type/guarantee_type.schema";

export const loan_schema = pgTable(
  "loan",
  {
    id: bigint("id", { mode: "number" })
      .generatedByDefaultAsIdentity()
      .primaryKey(),
    customer_id: bigint("customer_id", { mode: "number" })
      .notNull()
      .references(() => customer_schema.id, {
        onDelete: "restrict",
        onUpdate: "cascade",
      }),
    guarantee_type_id: bigint("guarantee_type_id", { mode: "number" })
      .notNull()
      .references(() => guarantee_type_schema.id, {
        onDelete: "restrict",
        onUpdate: "cascade",
      }),
    advisor_id: bigint("advisor_id", { mode: "number" })
      .notNull()
      .references(() => app_user_schema.id, {
        onDelete: "restrict",
        onUpdate: "cascade",
      }),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    term_months: smallint("term_months").notNull(),
    payment_modality: payment_modality_enum("payment_modality").notNull(),
    monthly_rate: numeric("monthly_rate", { precision: 5, scale: 2 }).notNull(),
    late_daily_rate: numeric("late_daily_rate", {
      precision: 6,
      scale: 3,
    }).notNull(),
    start_date: date("start_date", { mode: "string" }).notNull(),
    due_date: date("due_date", { mode: "string" }).notNull(),
    status: loan_status_enum("status").notNull().default("active"),
    notes: text("notes"),
    deactivated_at: timestamp("deactivated_at", { withTimezone: true }),
    deactivation_reason: varchar("deactivation_reason", { length: 200 }),
    deleted_at: timestamp("deleted_at", { withTimezone: true }),
    deletion_reason: varchar("deletion_reason", { length: 200 }),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_loan_customer").on(table.customer_id),
    index("idx_loan_status_due").on(table.status, table.due_date),
  ],
);

export type loan_select = typeof loan_schema.$inferSelect;
export type loan_insert = typeof loan_schema.$inferInsert;
