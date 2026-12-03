import { bigint, pgTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/pg-core"
import { customer_schema } from "../customer/customer.schema"
import { profile_schema } from "../profile/profile.schema"

export const reference_schema = pgTable(
  "reference",
  {
    id: bigint("id", { mode: "number" }).generatedByDefaultAsIdentity().primaryKey(),
    customer_id: bigint("customer_id", { mode: "number" })
      .notNull()
      .references(() => customer_schema.id, { onDelete: "restrict", onUpdate: "cascade" }),
    profile_id: bigint("profile_id", { mode: "number" })
      .notNull()
      .references(() => profile_schema.id, { onDelete: "restrict", onUpdate: "cascade" }),
    relationship: varchar("relationship", { length: 60 }),
    notes: text("notes"),
    deactivated_at: timestamp("deactivated_at", { withTimezone: true }),
    deleted_at: timestamp("deleted_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date())
  },
  (table) => [
    uniqueIndex("uq_reference_customer_profile").on(table.customer_id, table.profile_id)
  ]
)

export type reference_select = typeof reference_schema.$inferSelect
export type reference_insert = typeof reference_schema.$inferInsert
