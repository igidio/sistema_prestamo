import { ServerError } from "~/classes/server_error"
import { error_messages } from "~/data/error_messages"
import db from "~/database"
import {
  auth_repository,
  type session_user
} from "../auth/auth.repository"
import type {
  CustomerCreate,
  CustomerListQuery,
  CustomerUpdate,
  ReferenceCreate,
  ReferenceUpdate
} from "./customer.dto"
import { customer_repository } from "./customer.repository"

const normalize_phone = (value: string) => {
  const digits = value.replace(/\D/g, "")
  const local = digits.startsWith("591") ? digits.slice(3) : digits

  return `+591${local}`
}

const get_customer = async (id: number) => {
  const customer = await customer_repository.find(id)

  if (!customer) throw new ServerError(error_messages.not_found, 404)

  const references = await customer_repository.list_references(id)

  return {
    ...customer,
    loan_count: customer.loan_count ?? 0,
    overdue_loan_count: customer.overdue_loan_count ?? 0,
    max_days_overdue: customer.max_days_overdue ?? 0,
    has_overdue_loan: customer.has_overdue_loan ?? false,
    credit_rating: customer.credit_rating ?? "no_history",
    references
  }
}

const map_loan = (row: Awaited<ReturnType<typeof customer_repository.history_loans>>[number]) => ({
  id: row.loan_id,
  status: row.status,
  amount: Number(row.amount),
  total_to_pay: Number(row.total_to_pay),
  capital_paid: Number(row.capital_paid),
  interest_paid: Number(row.interest_paid),
  capital_outstanding: Number(row.capital_outstanding),
  interest_outstanding: Number(row.interest_outstanding),
  late_fee_due: Number(row.late_fee_due),
  balance: Number(row.balance),
  days_overdue: row.days_overdue ?? 0,
  is_overdue: row.is_overdue ?? false,
  start_date: row.start_date,
  due_date: row.due_date,
  term_months: row.term_months,
  monthly_rate: Number(row.monthly_rate)
})

export const customer_service = {
  list: async (query: CustomerListQuery) => {
    const offset = (query.page - 1) * query.limit
    const { data, total } = await customer_repository.list({
      q: query.q,
      rating: query.rating,
      active: query.active,
      limit: query.limit,
      offset
    })

    return {
      data: data.map((row) => ({
        ...row,
        loan_count: row.loan_count ?? 0,
        overdue_loan_count: row.overdue_loan_count ?? 0,
        max_days_overdue: row.max_days_overdue ?? 0,
        has_overdue_loan: row.has_overdue_loan ?? false,
        credit_rating: row.credit_rating ?? "no_history"
      })),
      count: total,
      limit: query.limit,
      offset,
      is_last_page: offset + data.length >= total
    }
  },

  get: get_customer,

  history: async (id: number) => {
    await get_customer(id)

    const [loans, payments, collaterals] = await Promise.all([
      customer_repository.history_loans(id),
      customer_repository.history_payments(id),
      customer_repository.history_collaterals(id)
    ])

    return {
      loans: loans.map(map_loan),
      payments: payments.map((row) => ({
        id: row.id,
        loan_id: row.loan_id,
        amount: Number(row.amount),
        method: row.method,
        kind: row.kind,
        paid_at: row.paid_at,
        notes: row.notes
      })),
      collaterals: collaterals.map((row) => ({
        id: row.id,
        loan_id: row.loan_id,
        description: row.description,
        custody_status: row.custody_status,
        appraised_value: Number(row.appraised_value),
        received_at: row.received_at,
        returned_at: row.returned_at
      }))
    }
  },

  create: async (data: CustomerCreate) => {
    const phone = normalize_phone(data.phone)
    const existing_profile = await auth_repository.find_profile_by_document(
      data.ci,
      data.ci_ext
    )

    if (existing_profile) {
      const existing_customer =
        await customer_repository.find_by_profile_id(existing_profile.id)

      if (existing_customer) {
        throw new ServerError(error_messages.customer_exists, 409)
      }
    }

    const created = await db.transaction(async (tx) => {
      const profile = existing_profile
        ? existing_profile
        : await auth_repository.create_profile(
            {
              ci: data.ci,
              ci_ext: data.ci_ext,
              first_name: data.first_name,
              last_name: data.last_name,
              phone,
              email: data.email ?? null,
              address: data.address ?? null
            },
            tx
          )

      if (!profile) {
        throw new ServerError(error_messages.internal_error, 500)
      }

      return await customer_repository.create_customer(
        {
          profile_id: profile.id,
          notes: data.notes ?? null
        },
        tx
      )
    })

    if (!created) throw new ServerError(error_messages.internal_error, 500)

    return await get_customer(created.id)
  },

  update: async (
    id: number,
    data: CustomerUpdate,
    actor: session_user
  ) => {
    const customer = await get_customer(id)
    const profile = await customer_repository.find_profile(customer.profile_id)

    if (!profile) throw new ServerError(error_messages.not_found, 404)

    const ci = data.ci ?? profile.ci
    const ci_ext = data.ci_ext ?? profile.ci_ext
    const ci_changed = ci !== profile.ci || ci_ext !== profile.ci_ext

    if (ci_changed) {
      if (
        (await customer_repository.has_loans(id)) &&
        actor.role !== "admin"
      ) {
        throw new ServerError(error_messages.ci_change_requires_admin, 403)
      }

      const existing = await auth_repository.find_profile_by_document(
        ci,
        ci_ext
      )

      if (existing && existing.id !== profile.id) {
        throw new ServerError(error_messages.ci_taken, 409)
      }
    }

    const profile_data: Partial<typeof profile> = {}

    if (data.ci !== undefined) profile_data.ci = data.ci
    if (data.ci_ext !== undefined) profile_data.ci_ext = data.ci_ext
    if (data.first_name !== undefined) profile_data.first_name = data.first_name
    if (data.last_name !== undefined) profile_data.last_name = data.last_name
    if (data.phone !== undefined) profile_data.phone = normalize_phone(data.phone)
    if (data.email !== undefined) profile_data.email = data.email
    if (data.address !== undefined) profile_data.address = data.address

    await db.transaction(async (tx) => {
      if (Object.keys(profile_data).length > 0) {
        await customer_repository.update_profile(profile.id, profile_data, tx)
      }

      if (data.notes !== undefined) {
        await customer_repository.update_customer(
          id,
          { notes: data.notes },
          tx
        )
      }
    })

    return await get_customer(id)
  },

  toggle: async (id: number) => {
    const customer = await get_customer(id)

    await customer_repository.set_deactivated(
      id,
      customer.deactivated_at ? null : new Date()
    )

    return await get_customer(id)
  },

  remove: async (id: number) => {
    await get_customer(id)

    if (await customer_repository.has_loans(id)) {
      throw new ServerError(error_messages.customer_has_loans, 409)
    }

    if (await customer_repository.has_references(id)) {
      throw new ServerError(error_messages.customer_has_references, 409)
    }

    await customer_repository.soft_delete(id)

    return { message: "Cliente dado de baja." }
  },

  add_reference: async (customer_id: number, data: ReferenceCreate) => {
    const customer = await get_customer(customer_id)
    let profile = data.profile_id
      ? await customer_repository.find_profile(data.profile_id)
      : null

    if (!profile && data.ci && data.first_name && data.last_name && data.phone) {
      const existing = await auth_repository.find_profile_by_document(
        data.ci,
        data.ci_ext ?? "LP"
      )

      profile = existing
        ? await customer_repository.find_profile(existing.id)
        : await auth_repository
            .create_profile({
              ci: data.ci,
              ci_ext: data.ci_ext ?? "LP",
              first_name: data.first_name,
              last_name: data.last_name,
              phone: normalize_phone(data.phone),
              email: data.email ?? null,
              address: data.address ?? null
            })
            .then((row) =>
              row ? customer_repository.find_profile(row.id) : null
            )
    }

    if (!profile) throw new ServerError(error_messages.not_found, 404)

    if (profile.id === customer.profile_id) {
      throw new ServerError(error_messages.reference_self, 409)
    }

    if (
      await customer_repository.find_reference_by_profile(
        customer_id,
        profile.id
      )
    ) {
      throw new ServerError(error_messages.reference_exists, 409)
    }

    await customer_repository.create_reference({
      customer_id,
      profile_id: profile.id,
      relationship: data.relationship ?? null,
      notes: data.notes ?? null
    })

    return await get_customer(customer_id)
  },

  update_reference: async (
    customer_id: number,
    reference_id: number,
    data: ReferenceUpdate
  ) => {
    const reference = await customer_repository.find_reference(
      reference_id,
      customer_id
    )

    if (!reference) throw new ServerError(error_messages.not_found, 404)

    const values: Partial<typeof reference> = {}

    if (data.relationship !== undefined) values.relationship = data.relationship
    if (data.notes !== undefined) values.notes = data.notes
    if (data.active !== undefined) {
      values.deactivated_at = data.active ? null : new Date()
    }

    await customer_repository.update_reference(reference_id, values)

    return await get_customer(customer_id)
  }
}
