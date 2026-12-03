import type { guarantee_type_insert } from "~/modules/guarantee_type/guarantee_type.schema"
import { guarantee_type_schema } from "~/modules/guarantee_type/guarantee_type.schema"
import type { Seeder } from "../../types"

const data: guarantee_type_insert[] = [
  {
    id: 1,
    slug: "electronico",
    name: "Electrónico",
    max_amount: "20000.00",
    max_loan_percentage: "60.00",
    suggested_monthly_rate: "8.00",
    late_daily_rate: "0.500",
    late_fee_cap_percent: "30.00",
    auction_after_days: 30,
    description: "Celulares, laptops, tablets y equipos similares."
  },
  {
    id: 2,
    slug: "vehiculo",
    name: "Vehículo",
    max_amount: "80000.00",
    max_loan_percentage: "50.00",
    suggested_monthly_rate: "7.00",
    late_daily_rate: "0.400",
    late_fee_cap_percent: "30.00",
    auction_after_days: 45,
    description: "Automóviles, motocicletas y vehículos con placa."
  },
  {
    id: 3,
    slug: "joya",
    name: "Joya",
    max_amount: "30000.00",
    max_loan_percentage: "50.00",
    suggested_monthly_rate: "8.50",
    late_daily_rate: "0.600",
    late_fee_cap_percent: "35.00",
    auction_after_days: 30,
    description: "Oro, plata y piedras preciosas."
  },
  {
    id: 4,
    slug: "otro",
    name: "Otro",
    max_amount: "10000.00",
    max_loan_percentage: "40.00",
    suggested_monthly_rate: "9.00",
    late_daily_rate: "0.700",
    late_fee_cap_percent: "35.00",
    auction_after_days: 30,
    description: "Bienes sin serie que el negocio acepte."
  }
]

export default {
  data,
  type: guarantee_type_schema
} satisfies Seeder<typeof guarantee_type_schema>
