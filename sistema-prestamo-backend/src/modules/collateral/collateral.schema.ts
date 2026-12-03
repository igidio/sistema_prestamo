import {
  bigint,
  date,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { custody_status_enum } from "../../database/enums";
import { app_user_schema } from "../user/app_user.schema";
import { guarantee_type_schema } from "../guarantee_type/guarantee_type.schema";
import { loan_schema } from "../loan/loan.schema";

export const collateral_schema = pgTable(
  "collateral",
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
    guarantee_type_id: bigint("guarantee_type_id", { mode: "number" })
      .notNull()
      .references(() => guarantee_type_schema.id, {
        onDelete: "restrict",
        onUpdate: "cascade",
      }),
    description: varchar("description", { length: 200 }).notNull(),
    brand: varchar("brand", { length: 80 }),
    model: varchar("model", { length: 80 }),
    appraised_value: numeric("appraised_value", {
      precision: 14,
      scale: 2,
    }).notNull(),
    location: varchar("location", { length: 120 }).notNull(),
    custody_status: custody_status_enum("custody_status")
      .notNull()
      .default("in_custody"),
    received_at: date("received_at", { mode: "string" }).notNull(),
    returned_at: date("returned_at", { mode: "string" }),
    auction_at: date("auction_at", { mode: "string" }),
    condition_notes: text("condition_notes"),
    created_by_id: bigint("created_by_id", { mode: "number" }).references(
      () => app_user_schema.id,
      { onDelete: "set null", onUpdate: "cascade" },
    ),
    deactivated_at: timestamp("deactivated_at", { withTimezone: true }),
    deleted_at: timestamp("deleted_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_collateral_loan").on(table.loan_id),
    index("idx_collateral_custody").on(table.custody_status),
  ],
);

export type collateral_select = typeof collateral_schema.$inferSelect;
export type collateral_insert = typeof collateral_schema.$inferInsert;
