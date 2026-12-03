import { bigint, index, pgTable, timestamp, uniqueIndex, varchar } from "drizzle-orm/pg-core"
import { document_extension_enum } from "../../database/enums"

export const profile_schema = pgTable(
  "profile",
  {
    id: bigint("id", { mode: "number" }).generatedByDefaultAsIdentity().primaryKey(),
    ci: varchar("ci", { length: 20 }).notNull(),
    ci_ext: document_extension_enum("ci_ext").notNull(),
    first_name: varchar("first_name", { length: 80 }).notNull(),
    last_name: varchar("last_name", { length: 80 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    email: varchar("email", { length: 120 }),
    address: varchar("address", { length: 200 }),
    deactivated_at: timestamp("deactivated_at", { withTimezone: true }),
    deleted_at: timestamp("deleted_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date())
  },
  (table) => [
    uniqueIndex("uq_profile_document").on(table.ci, table.ci_ext),
    index("idx_profile_search").on(table.last_name)
  ]
)

export type profile_select = typeof profile_schema.$inferSelect
export type profile_insert = typeof profile_schema.$inferInsert
