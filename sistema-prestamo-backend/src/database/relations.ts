import { relations } from "drizzle-orm"
import { profile_schema } from "../modules/profile/profile.schema"
import { customer_schema } from "../modules/customer/customer.schema"
import { reference_schema } from "../modules/reference/reference.schema"
import { app_user_schema } from "../modules/user/app_user.schema"
import { auth_token_schema } from "../modules/auth/auth_token.schema"
import { guarantee_type_schema } from "../modules/guarantee_type/guarantee_type.schema"
import { guarantee_type_rate_schema } from "../modules/guarantee_type/guarantee_type_rate.schema"
import { loan_schema } from "../modules/loan/loan.schema"
import { installment_schema } from "../modules/loan/installment.schema"
import { loan_status_history_schema } from "../modules/loan/loan_status_history.schema"
import { payment_schema } from "../modules/payment/payment.schema"
import { payment_allocation_schema } from "../modules/payment/payment_allocation.schema"
import { collateral_schema } from "../modules/collateral/collateral.schema"
import { serial_schema } from "../modules/collateral/serial.schema"
import { collateral_photo_schema } from "../modules/collateral/collateral_photo.schema"
import { whatsapp_notification_schema } from "../modules/notification/whatsapp_notification.schema"

export const profile_relations = relations(profile_schema, ({ one, many }) => ({
  customer: one(customer_schema, {
    fields: [profile_schema.id],
    references: [customer_schema.profile_id]
  }),
  user: one(app_user_schema, {
    fields: [profile_schema.id],
    references: [app_user_schema.profile_id]
  }),
  referenced_in: many(reference_schema)
}))

export const customer_relations = relations(customer_schema, ({ one, many }) => ({
  profile: one(profile_schema, {
    fields: [customer_schema.profile_id],
    references: [profile_schema.id]
  }),
  references: many(reference_schema),
  loans: many(loan_schema),
  notifications: many(whatsapp_notification_schema)
}))

export const reference_relations = relations(reference_schema, ({ one }) => ({
  customer: one(customer_schema, {
    fields: [reference_schema.customer_id],
    references: [customer_schema.id]
  }),
  profile: one(profile_schema, {
    fields: [reference_schema.profile_id],
    references: [profile_schema.id]
  })
}))

export const app_user_relations = relations(app_user_schema, ({ one, many }) => ({
  profile: one(profile_schema, {
    fields: [app_user_schema.profile_id],
    references: [profile_schema.id]
  }),
  tokens: many(auth_token_schema, { relationName: "auth_token_user" }),
  created_tokens: many(auth_token_schema, { relationName: "auth_token_creator" }),
  loans: many(loan_schema),
  payments: many(payment_schema),
  collaterals: many(collateral_schema),
  status_changes: many(loan_status_history_schema),
  notifications: many(whatsapp_notification_schema)
}))

export const auth_token_relations = relations(auth_token_schema, ({ one }) => ({
  user: one(app_user_schema, {
    fields: [auth_token_schema.user_id],
    references: [app_user_schema.id],
    relationName: "auth_token_user"
  }),
  created_by: one(app_user_schema, {
    fields: [auth_token_schema.created_by_id],
    references: [app_user_schema.id],
    relationName: "auth_token_creator"
  })
}))

export const guarantee_type_relations = relations(guarantee_type_schema, ({ many }) => ({
  rates: many(guarantee_type_rate_schema),
  loans: many(loan_schema),
  collaterals: many(collateral_schema)
}))

export const guarantee_type_rate_relations = relations(
  guarantee_type_rate_schema,
  ({ one }) => ({
    guarantee_type: one(guarantee_type_schema, {
      fields: [guarantee_type_rate_schema.guarantee_type_id],
      references: [guarantee_type_schema.id]
    })
  })
)

export const loan_relations = relations(loan_schema, ({ one, many }) => ({
  customer: one(customer_schema, {
    fields: [loan_schema.customer_id],
    references: [customer_schema.id]
  }),
  guarantee_type: one(guarantee_type_schema, {
    fields: [loan_schema.guarantee_type_id],
    references: [guarantee_type_schema.id]
  }),
  advisor: one(app_user_schema, {
    fields: [loan_schema.advisor_id],
    references: [app_user_schema.id]
  }),
  installments: many(installment_schema),
  payments: many(payment_schema),
  collaterals: many(collateral_schema),
  status_history: many(loan_status_history_schema),
  notifications: many(whatsapp_notification_schema)
}))

export const installment_relations = relations(installment_schema, ({ one, many }) => ({
  loan: one(loan_schema, {
    fields: [installment_schema.loan_id],
    references: [loan_schema.id]
  }),
  allocations: many(payment_allocation_schema)
}))

export const payment_relations = relations(payment_schema, ({ one, many }) => ({
  loan: one(loan_schema, {
    fields: [payment_schema.loan_id],
    references: [loan_schema.id]
  }),
  cashier: one(app_user_schema, {
    fields: [payment_schema.cashier_id],
    references: [app_user_schema.id]
  }),
  allocations: many(payment_allocation_schema),
  notifications: many(whatsapp_notification_schema)
}))

export const payment_allocation_relations = relations(
  payment_allocation_schema,
  ({ one }) => ({
    payment: one(payment_schema, {
      fields: [payment_allocation_schema.payment_id],
      references: [payment_schema.id]
    }),
    installment: one(installment_schema, {
      fields: [payment_allocation_schema.installment_id],
      references: [installment_schema.id]
    })
  })
)

export const collateral_relations = relations(collateral_schema, ({ one, many }) => ({
  loan: one(loan_schema, {
    fields: [collateral_schema.loan_id],
    references: [loan_schema.id]
  }),
  guarantee_type: one(guarantee_type_schema, {
    fields: [collateral_schema.guarantee_type_id],
    references: [guarantee_type_schema.id]
  }),
  created_by: one(app_user_schema, {
    fields: [collateral_schema.created_by_id],
    references: [app_user_schema.id]
  }),
  serial: one(serial_schema, {
    fields: [collateral_schema.id],
    references: [serial_schema.collateral_id]
  }),
  photos: many(collateral_photo_schema)
}))

export const serial_relations = relations(serial_schema, ({ one }) => ({
  collateral: one(collateral_schema, {
    fields: [serial_schema.collateral_id],
    references: [collateral_schema.id]
  })
}))

export const collateral_photo_relations = relations(
  collateral_photo_schema,
  ({ one }) => ({
    collateral: one(collateral_schema, {
      fields: [collateral_photo_schema.collateral_id],
      references: [collateral_schema.id]
    })
  })
)

export const whatsapp_notification_relations = relations(
  whatsapp_notification_schema,
  ({ one }) => ({
    customer: one(customer_schema, {
      fields: [whatsapp_notification_schema.customer_id],
      references: [customer_schema.id]
    }),
    loan: one(loan_schema, {
      fields: [whatsapp_notification_schema.loan_id],
      references: [loan_schema.id]
    }),
    payment: one(payment_schema, {
      fields: [whatsapp_notification_schema.payment_id],
      references: [payment_schema.id]
    }),
    created_by: one(app_user_schema, {
      fields: [whatsapp_notification_schema.created_by_id],
      references: [app_user_schema.id]
    })
  })
)

export const loan_status_history_relations = relations(
  loan_status_history_schema,
  ({ one }) => ({
    loan: one(loan_schema, {
      fields: [loan_status_history_schema.loan_id],
      references: [loan_schema.id]
    }),
    changed_by: one(app_user_schema, {
      fields: [loan_status_history_schema.changed_by_id],
      references: [app_user_schema.id]
    })
  })
)

export const relations_map = {
  profile_relations,
  customer_relations,
  reference_relations,
  app_user_relations,
  auth_token_relations,
  guarantee_type_relations,
  guarantee_type_rate_relations,
  loan_relations,
  installment_relations,
  payment_relations,
  payment_allocation_relations,
  collateral_relations,
  serial_relations,
  collateral_photo_relations,
  whatsapp_notification_relations,
  loan_status_history_relations
}
