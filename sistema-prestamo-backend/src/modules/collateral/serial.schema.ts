import { bigint, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";
import { serial_kind_enum } from "../../database/enums";
import { collateral_schema } from "./collateral.schema";

export const serial_schema = pgTable("serial", {
  id: bigint("id", { mode: "number" })
    .generatedByDefaultAsIdentity()
    .primaryKey(),
  collateral_id: bigint("collateral_id", { mode: "number" })
    .notNull()
    .unique()
    .references(() => collateral_schema.id, {
      onDelete: "restrict",
      onUpdate: "cascade",
    }),
  kind: serial_kind_enum("kind").notNull(),
  value: varchar("value", { length: 60 }).notNull(),
  detail: varchar("detail", { length: 200 }),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  deleted_at: timestamp("deleted_at", { withTimezone: true }),
});

export type serial_select = typeof serial_schema.$inferSelect;
export type serial_insert = typeof serial_schema.$inferInsert;
