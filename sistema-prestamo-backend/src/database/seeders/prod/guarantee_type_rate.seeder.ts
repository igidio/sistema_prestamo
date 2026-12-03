import type { guarantee_type_rate_insert } from "~/modules/guarantee_type/guarantee_type_rate.schema"
import { guarantee_type_rate_schema } from "~/modules/guarantee_type/guarantee_type_rate.schema"
import type { Seeder } from "../../types"

const data: guarantee_type_rate_insert[] = [
  { id: 1, guarantee_type_id: 1, min_months: 1, max_months: 3, monthly_rate: "8.00" },
  { id: 2, guarantee_type_id: 1, min_months: 4, max_months: 6, monthly_rate: "7.50" },
  { id: 3, guarantee_type_id: 1, min_months: 7, max_months: 12, monthly_rate: "7.00" },
  { id: 4, guarantee_type_id: 2, min_months: 1, max_months: 6, monthly_rate: "7.00" },
  { id: 5, guarantee_type_id: 2, min_months: 7, max_months: 12, monthly_rate: "6.50" },
  { id: 6, guarantee_type_id: 2, min_months: 13, max_months: 24, monthly_rate: "6.00" },
  { id: 7, guarantee_type_id: 3, min_months: 1, max_months: 3, monthly_rate: "8.50" },
  { id: 8, guarantee_type_id: 3, min_months: 4, max_months: 9, monthly_rate: "8.00" },
  { id: 9, guarantee_type_id: 3, min_months: 10, max_months: 12, monthly_rate: "7.50" },
  { id: 10, guarantee_type_id: 4, min_months: 1, max_months: 6, monthly_rate: "9.00" },
  { id: 11, guarantee_type_id: 4, min_months: 7, max_months: 12, monthly_rate: "8.50" },
  { id: 12, guarantee_type_id: 4, min_months: 13, max_months: 18, monthly_rate: "8.00" }
]

export default {
  data,
  type: guarantee_type_rate_schema
} satisfies Seeder<typeof guarantee_type_rate_schema>
