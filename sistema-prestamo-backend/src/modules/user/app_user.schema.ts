import { bigint, pgTable, timestamp, varchar } from "drizzle-orm/pg-core"
import { user_role_enum } from "../../database/enums"
import { profile_schema } from "../profile/profile.schema"

export const app_user_schema = pgTable("app_user", {
  id: bigint("id", { mode: "number" }).generatedByDefaultAsIdentity().primaryKey(),
  profile_id: bigint("profile_id", { mode: "number" })
    .notNull()
    .unique()
    .references(() => profile_schema.id, { onDelete: "restrict", onUpdate: "cascade" }),
  username: varchar("username", { length: 60 }).notNull().unique(),
  email: varchar("email", { length: 120 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  role: user_role_enum("role").notNull(),
  deactivated_at: timestamp("deactivated_at", { withTimezone: true }),
  deleted_at: timestamp("deleted_at", { withTimezone: true }),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date())
})

export type app_user_select = typeof app_user_schema.$inferSelect
export type app_user_insert = typeof app_user_schema.$inferInsert
