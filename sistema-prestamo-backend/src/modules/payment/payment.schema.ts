import {
  bigint,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { payment_kind_enum, payment_method_enum } from "../../database/enums";
import { app_user_schema } from "../user/app_user.schema";
import { loan_schema } from "../loan/loan.schema";

export const payment_schema = pgTable(
  "payment",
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
    cashier_id: bigint("cashier_id", { mode: "number" })
      .notNull()
      .references(() => app_user_schema.id, {
        onDelete: "restrict",
        onUpdate: "cascade",
      }),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    method: payment_method_enum("method").notNull(),
    kind: payment_kind_enum("kind").notNull().default("payment"),
    paid_at: timestamp("paid_at", { withTimezone: true }).notNull(),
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
    index("idx_payment_loan").on(table.loan_id),
    index("idx_payment_paid_at").on(table.paid_at),
  ],
);

export type payment_select = typeof payment_schema.$inferSelect;
export type payment_insert = typeof payment_schema.$inferInsert;
