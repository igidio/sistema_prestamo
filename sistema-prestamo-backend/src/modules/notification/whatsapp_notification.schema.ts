import {
  bigint,
  index,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import {
  whatsapp_event_enum,
  whatsapp_mode_enum,
  whatsapp_status_enum,
} from "../../database/enums";
import { app_user_schema } from "../user/app_user.schema";
import { customer_schema } from "../customer/customer.schema";
import { loan_schema } from "../loan/loan.schema";
import { payment_schema } from "../payment/payment.schema";

export const whatsapp_notification_schema = pgTable(
  "whatsapp_notification",
  {
    id: bigint("id", { mode: "number" })
      .generatedByDefaultAsIdentity()
      .primaryKey(),
    customer_id: bigint("customer_id", { mode: "number" })
      .notNull()
      .references(() => customer_schema.id, {
        onDelete: "restrict",
        onUpdate: "cascade",
      }),
    loan_id: bigint("loan_id", { mode: "number" }).references(
      () => loan_schema.id,
      {
        onDelete: "set null",
        onUpdate: "cascade",
      },
    ),
    payment_id: bigint("payment_id", { mode: "number" }).references(
      () => payment_schema.id,
      { onDelete: "set null", onUpdate: "cascade" },
    ),
    event: whatsapp_event_enum("event").notNull(),
    mode: whatsapp_mode_enum("mode").notNull(),
    recipient_phone: varchar("recipient_phone", { length: 20 }).notNull(),
    message_body: text("message_body").notNull(),
    status: whatsapp_status_enum("status").notNull().default("pending"),
    scheduled_for: timestamp("scheduled_for", { withTimezone: true }),
    sent_at: timestamp("sent_at", { withTimezone: true }),
    error_message: varchar("error_message", { length: 200 }),
    created_by_id: bigint("created_by_id", { mode: "number" }).references(
      () => app_user_schema.id,
      { onDelete: "set null", onUpdate: "cascade" },
    ),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    deleted_at: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("idx_notification_loan_event").on(table.loan_id, table.event),
    index("idx_notification_status").on(table.status),
  ],
);

export type whatsapp_notification_select =
  typeof whatsapp_notification_schema.$inferSelect;
export type whatsapp_notification_insert =
  typeof whatsapp_notification_schema.$inferInsert;
