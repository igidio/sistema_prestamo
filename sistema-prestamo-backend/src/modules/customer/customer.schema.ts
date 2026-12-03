import { bigint, pgTable, text, timestamp } from "drizzle-orm/pg-core"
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
