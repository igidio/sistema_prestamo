import { ServerError } from "~/classes/server_error"
import { error_messages } from "~/data/error_messages"
import { slugify } from "~/helpers/slug"
import type {
  GuaranteeTypeCreate,
  GuaranteeTypeUpdate,
  RateCreate,
  RateUpdate
} from "./guarantee_type.dto"
import { guarantee_type_repository } from "./guarantee_type.repository"
import type { guarantee_type_schema } from "./guarantee_type.schema"
import type { guarantee_type_rate_schema } from "./guarantee_type_rate.schema"

type type_row = typeof guarantee_type_schema.$inferSelect
type rate_row = typeof guarantee_type_rate_schema.$inferSelect

const map_type = (row: type_row) => ({
  ...row,
  max_amount: Number(row.max_amount),
  max_loan_percentage: Number(row.max_loan_percentage),
  suggested_monthly_rate: Number(row.suggested_monthly_rate),
  late_daily_rate: Number(row.late_daily_rate),
  late_fee_cap_percent: Number(row.late_fee_cap_percent),
  status: row.deactivated_at ? "inactive" : "active"
})

const map_rate = (row: rate_row) => ({
  ...row,
  monthly_rate: Number(row.monthly_rate),
  status: row.deactivated_at ? "inactive" : "active"
})

const get_type = async (id: number) => {
  const type = await guarantee_type_repository.find_type(id)

  if (!type) throw new ServerError(error_messages.not_found, 404)

  const rates = await guarantee_type_repository.list_rates(id)

  return { ...map_type(type), rates: rates.map(map_rate) }
}

export const guarantee_type_service = {
  list: async (active?: "true" | "false") => {
    const types = await guarantee_type_repository.list_types(active)
    const rates = await guarantee_type_repository.list_rates()

    return types.map((type) => ({
      ...map_type(type),
      rates: rates
        .filter((rate) => rate.guarantee_type_id === type.id)
        .map(map_rate)
    }))
  },

  get: get_type,

  create: async (data: GuaranteeTypeCreate) => {
    const slug = slugify(data.name)

    if (!slug) {
      throw new ServerError(error_messages.validation, 422)
    }

    if (await guarantee_type_repository.find_type_by_slug(slug)) {
      throw new ServerError(error_messages.slug_taken, 409)
    }

    const created = await guarantee_type_repository.create_type({
      slug,
      name: data.name,
      max_amount: String(data.max_amount),
      max_loan_percentage: String(data.max_loan_percentage),
      suggested_monthly_rate: String(data.suggested_monthly_rate),
      late_daily_rate: String(data.late_daily_rate),
      late_fee_cap_percent: String(data.late_fee_cap_percent ?? 30),
      auction_after_days: data.auction_after_days ?? 30,
      description: data.description ?? null
    })

    if (!created) throw new ServerError(error_messages.internal_error, 500)

    return await get_type(created.id)
  },

  update: async (id: number, data: GuaranteeTypeUpdate) => {
    await get_type(id)

    const values: Partial<typeof guarantee_type_schema.$inferInsert> = {}

    if (data.name !== undefined) values.name = data.name
    if (data.max_amount !== undefined) {
      values.max_amount = String(data.max_amount)
    }
    if (data.max_loan_percentage !== undefined) {
      values.max_loan_percentage = String(data.max_loan_percentage)
    }
    if (data.suggested_monthly_rate !== undefined) {
      values.suggested_monthly_rate = String(data.suggested_monthly_rate)
    }
    if (data.late_daily_rate !== undefined) {
      values.late_daily_rate = String(data.late_daily_rate)
    }
    if (data.late_fee_cap_percent !== undefined) {
      values.late_fee_cap_percent = String(data.late_fee_cap_percent)
    }
    if (data.auction_after_days !== undefined) {
      values.auction_after_days = data.auction_after_days
    }
    if (data.description !== undefined) {
      values.description = data.description
    }

    await guarantee_type_repository.update_type(id, values)

    return await get_type(id)
  },

  toggle: async (id: number) => {
    const type = await guarantee_type_repository.find_type(id)

    if (!type) throw new ServerError(error_messages.not_found, 404)

    await guarantee_type_repository.set_deactivated(
      id,
      type.deactivated_at ? null : new Date()
    )

    return await get_type(id)
  },

  remove: async (id: number) => {
    await get_type(id)

    if (await guarantee_type_repository.has_dependencies(id)) {
      throw new ServerError(error_messages.type_has_dependencies, 409)
    }

    await guarantee_type_repository.soft_delete(id)

    return { message: "Tipo dado de baja." }
  },

  create_rate: async (type_id: number, data: RateCreate) => {
    await get_type(type_id)

    if (
      await guarantee_type_repository.find_overlap(
        type_id,
        data.min_months,
        data.max_months
      )
    ) {
      throw new ServerError(error_messages.rate_overlap, 409)
    }

    const created = await guarantee_type_repository.create_rate({
      guarantee_type_id: type_id,
      min_months: data.min_months,
      max_months: data.max_months,
      monthly_rate: String(data.monthly_rate)
    })

    if (!created) throw new ServerError(error_messages.internal_error, 500)

    return await get_type(type_id)
  },

  update_rate: async (
    type_id: number,
    rate_id: number,
    data: RateUpdate
  ) => {
    const rate = await guarantee_type_repository.find_rate(rate_id)

    if (!rate || rate.guarantee_type_id !== type_id) {
      throw new ServerError(error_messages.not_found, 404)
    }

    const min_months = data.min_months ?? rate.min_months
    const max_months = data.max_months ?? rate.max_months

    if (min_months > max_months) {
      throw new ServerError(error_messages.invalid_rate_range, 422)
    }

    if (
      await guarantee_type_repository.find_overlap(
        type_id,
        min_months,
        max_months,
        rate_id
      )
    ) {
      throw new ServerError(error_messages.rate_overlap, 409)
    }

    const values: Partial<typeof guarantee_type_rate_schema.$inferInsert> = {}

    if (data.min_months !== undefined) values.min_months = data.min_months
    if (data.max_months !== undefined) values.max_months = data.max_months
    if (data.monthly_rate !== undefined) {
      values.monthly_rate = String(data.monthly_rate)
    }

    await guarantee_type_repository.update_rate(rate_id, values)

    return await get_type(type_id)
  },

  remove_rate: async (type_id: number, rate_id: number) => {
    const rate = await guarantee_type_repository.find_rate(rate_id)

    if (!rate || rate.guarantee_type_id !== type_id) {
      throw new ServerError(error_messages.not_found, 404)
    }

    if (await guarantee_type_repository.has_active_loans(type_id)) {
      throw new ServerError(error_messages.rate_in_use, 409)
    }

    await guarantee_type_repository.soft_delete_rate(rate_id)

    return await get_type(type_id)
  }
}
