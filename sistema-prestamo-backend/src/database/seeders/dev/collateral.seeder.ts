import type { collateral_insert } from "~/modules/collateral/collateral.schema"
import { collateral_schema } from "~/modules/collateral/collateral.schema"
import type { Seeder } from "../../types"

const date_offset = (days: number) => {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + days)

  return date.toISOString().slice(0, 10)
}

const data: collateral_insert[] = Array.from({ length: 10 }, (_, index) => {
  const paid = index >= 1 && index <= 5
  const guarantee_type_id = (index % 4) + 1

  return {
    id: index + 1,
    loan_id: index + 1,
    guarantee_type_id,
    description: `Bien de ejemplo ${index + 1}`,
    appraised_value: "2000.00",
    location: "Caja fuerte 1",
    custody_status: paid ? "returned" : "in_custody",
    received_at: date_offset(paid ? -60 : index === 0 ? -40 : 0),
    returned_at: paid ? date_offset(-25) : null,
    condition_notes: "Sin observaciones al recibir",
    created_by_id: 1
  }
})

export default {
  data,
  type: collateral_schema
} satisfies Seeder<typeof collateral_schema>
