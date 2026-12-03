import {
  bigint,
  index,
  numeric,
  pgTable,
  timestamp,
} from "drizzle-orm/pg-core";
import { installment_schema } from "../loan/installment.schema";
import { payment_schema } from "./payment.schema";

export const payment_allocation_schema = pgTable(
  "payment_allocation",
  {
    id: bigint("id", { mode: "number" })
      .generatedByDefaultAsIdentity()
      .primaryKey(),
    payment_id: bigint("payment_id", { mode: "number" })
      .notNull()
      .references(() => payment_schema.id, {
        onDelete: "restrict",
        onUpdate: "cascade",
      }),
    installment_id: bigint("installment_id", { mode: "number" }).references(
      () => installment_schema.id,
      { onDelete: "restrict", onUpdate: "cascade" },
    ),
    capital: numeric("capital", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    interest: numeric("interest", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    late_fee: numeric("late_fee", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deleted_at: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("idx_alloc_payment").on(table.payment_id),
    index("idx_alloc_installment").on(table.installment_id),
  ],
);

export type payment_allocation_select =
  typeof payment_allocation_schema.$inferSelect;
export type payment_allocation_insert =
  typeof payment_allocation_schema.$inferInsert;
