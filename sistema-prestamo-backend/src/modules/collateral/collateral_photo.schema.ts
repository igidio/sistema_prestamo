import {
  bigint,
  pgTable,
  smallint,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { collateral_schema } from "./collateral.schema";

export const collateral_photo_schema = pgTable("collateral_photo", {
  id: bigint("id", { mode: "number" })
    .generatedByDefaultAsIdentity()
    .primaryKey(),
  collateral_id: bigint("collateral_id", { mode: "number" })
    .notNull()
    .references(() => collateral_schema.id, {
      onDelete: "restrict",
      onUpdate: "cascade",
    }),
  path: varchar("path", { length: 255 }).notNull(),
  caption: varchar("caption", { length: 120 }),
  sort_order: smallint("sort_order").notNull().default(0),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  deleted_at: timestamp("deleted_at", { withTimezone: true }),
});

export type collateral_photo_select =
  typeof collateral_photo_schema.$inferSelect;
export type collateral_photo_insert =
  typeof collateral_photo_schema.$inferInsert;
