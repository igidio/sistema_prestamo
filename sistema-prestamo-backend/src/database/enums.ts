import { pgEnum } from "drizzle-orm/pg-core"

export const document_extension_values = [
  "LP",
  "SC",
  "CB",
  "CH",
  "OR",
  "PT",
  "TJ",
  "BE",
  "PD",
  "EX"
] as const

export const document_extension_enum = pgEnum(
  "document_extension",
  document_extension_values
)

export const user_role_enum = pgEnum("user_role", ["admin", "advisor", "cashier"])

export const auth_token_purpose_enum = pgEnum("auth_token_purpose", [
  "refresh",
  "invitation",
  "password_reset"
])

export const payment_modality_enum = pgEnum("payment_modality", [
  "installments",
  "single_payment"
])

export const loan_status_enum = pgEnum("loan_status", [
  "active",
  "paid",
  "guarantee_executed"
])

export const payment_method_enum = pgEnum("payment_method", ["cash", "qr", "transfer"])

export const payment_kind_enum = pgEnum("payment_kind", [
  "payment",
  "renewal",
  "full_settlement",
  "waiver"
])

export const serial_kind_enum = pgEnum("serial_kind", [
  "vehicle",
  "mobile",
  "laptop",
  "other"
])

export const custody_status_enum = pgEnum("custody_status", [
  "in_custody",
  "returned",
  "in_auction",
  "auctioned"
])

export const whatsapp_event_enum = pgEnum("whatsapp_event", [
  "loan_granted",
  "payment_registered",
  "due_reminder",
  "overdue_notice"
])

export const whatsapp_mode_enum = pgEnum("whatsapp_mode", [
  "wa_me",
  "cloud_api",
  "twilio"
])

export const whatsapp_status_enum = pgEnum("whatsapp_status", [
  "pending",
  "sent",
  "failed",
  "cancelled"
])
