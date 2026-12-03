import { bigint, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";
import { loan_status_enum } from "../../database/enums";
import { app_user_schema } from "../user/app_user.schema";
import { loan_schema } from "./loan.schema";

export const loan_status_history_schema = pgTable("loan_status_history", {
  id: bigint("id", { mode: "number" })
    .generatedByDefaultAsIdentity()
    .primaryKey(),
  loan_id: bigint("loan_id", { mode: "number" })
    .notNull()
    .references(() => loan_schema.id, {
      onDelete: "restrict",
      onUpdate: "cascade",
    }),
  from_status: loan_status_enum("from_status"),
  to_status: loan_status_enum("to_status").notNull(),
  reason: varchar("reason", { length: 200 }),
  changed_by_id: bigint("changed_by_id", { mode: "number" }).references(
    () => app_user_schema.id,
    { onDelete: "set null", onUpdate: "cascade" },
  ),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type loan_status_history_select =
  typeof loan_status_history_schema.$inferSelect;
export type loan_status_history_insert =
  typeof loan_status_history_schema.$inferInsert;
