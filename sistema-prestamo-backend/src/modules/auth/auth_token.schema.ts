import { bigint, index, pgTable, timestamp, uniqueIndex, varchar } from "drizzle-orm/pg-core"
import { auth_token_purpose_enum, user_role_enum } from "../../database/enums"
import { app_user_schema } from "../user/app_user.schema"

export const auth_token_schema = pgTable(
  "auth_token",
  {
    id: bigint("id", { mode: "number" }).generatedByDefaultAsIdentity().primaryKey(),
    token_hash: varchar("token_hash", { length: 128 }).notNull().unique(),
    purpose: auth_token_purpose_enum("purpose").notNull(),
    email: varchar("email", { length: 120 }),
    user_id: bigint("user_id", { mode: "number" }).references(() => app_user_schema.id, {
      onDelete: "set null",
      onUpdate: "cascade"
    }),
    role: user_role_enum("role"),
    created_by_id: bigint("created_by_id", { mode: "number" }).references(
      () => app_user_schema.id,
      { onDelete: "set null", onUpdate: "cascade" }
    ),
    expires_at: timestamp("expires_at", { withTimezone: true }).notNull(),
    used_at: timestamp("used_at", { withTimezone: true }),
    revoked_at: timestamp("revoked_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date())
  },
  (table) => [
    index("idx_auth_token_email_purpose").on(table.email, table.purpose),
    index("idx_auth_token_expires").on(table.expires_at)
  ]
)

export type auth_token_select = typeof auth_token_schema.$inferSelect
export type auth_token_insert = typeof auth_token_schema.$inferInsert
