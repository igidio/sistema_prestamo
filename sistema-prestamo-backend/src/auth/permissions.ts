export const user_roles = ["admin", "advisor", "cashier"] as const

export type user_role = (typeof user_roles)[number]

export const features = [
  "dashboard",
  "loans",
  "customers",
  "payments",
  "collaterals",
  "guarantee_types",
  "notifications",
  "reports",
  "users",
  "account"
] as const

export type feature = (typeof features)[number]

const advisor_features: feature[] = [
  "dashboard",
  "loans",
  "customers",
  "payments",
  "collaterals",
  "guarantee_types",
  "notifications",
  "reports",
  "account"
]

const cashier_features: feature[] = [
  "dashboard",
  "loans",
  "customers",
  "payments",
  "collaterals",
  "guarantee_types",
  "notifications",
  "reports",
  "account"
]

export const role_features: Record<user_role, feature[]> = {
  admin: [...features],
  advisor: advisor_features,
  cashier: cashier_features
}

export const can = (role: user_role, feature: feature) =>
  role_features[role].includes(feature)
