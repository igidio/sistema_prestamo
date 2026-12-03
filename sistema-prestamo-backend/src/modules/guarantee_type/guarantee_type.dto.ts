import { z } from "zod"

const type_base = z.object({
  name: z.string().min(1).max(80).describe("Nombre visible del tipo."),
  max_amount: z.coerce
    .number()
    .min(0)
    .describe("Techo absoluto en Bs. Cero significa sin techo."),
  max_loan_percentage: z.coerce
    .number()
    .min(1)
    .max(100)
    .describe("Porcentaje máximo del avalúo que se puede prestar."),
  suggested_monthly_rate: z.coerce
    .number()
    .min(0)
    .max(100)
    .describe("Tasa mensual sugerida."),
  late_daily_rate: z.coerce
    .number()
    .min(0)
    .max(100)
    .describe("Mora diaria sobre el saldo vencido."),
  late_fee_cap_percent: z.coerce
    .number()
    .min(0)
    .max(100)
    .describe("Tope de la mora acumulada."),
  auction_after_days: z.coerce
    .number()
    .int()
    .min(1)
    .max(365)
    .describe("Días de atraso para pasar a remate."),
  description: z
    .string()
    .max(200)
    .optional()
    .describe("Texto de ayuda en pantalla.")
})

export const GuaranteeTypeCreateSchema = type_base.extend({
  late_fee_cap_percent: type_base.shape.late_fee_cap_percent.default(30),
  auction_after_days: type_base.shape.auction_after_days.default(30)
})

export const GuaranteeTypeUpdateSchema = type_base.partial()

export const GuaranteeTypeIdSchema = z.object({
  id: z.coerce
    .number()
    .int()
    .positive()
    .describe("Identificador del tipo de garantía.")
})

export const GuaranteeTypeListQuerySchema = z.object({
  active: z
    .enum(["true", "false"])
    .optional()
    .describe("Filtra por tipos habilitados o deshabilitados.")
})

const rate_base = z.object({
  min_months: z.coerce
    .number()
    .int()
    .min(1)
    .max(60)
    .describe("Plazo mínimo del tramo."),
  max_months: z.coerce
    .number()
    .int()
    .min(1)
    .max(60)
    .describe("Plazo máximo del tramo."),
  monthly_rate: z.coerce
    .number()
    .min(0.01)
    .max(100)
    .describe("Tasa mensual del tramo.")
})

export const RateCreateSchema = rate_base.refine(
  (data) => data.min_months <= data.max_months,
  {
    message: "El plazo mínimo no puede superar al máximo.",
    path: ["max_months"]
  }
)

export const RateUpdateSchema = rate_base.partial()

export const RateParamsSchema = z.object({
  id: z.coerce
    .number()
    .int()
    .positive()
    .describe("Identificador del tipo de garantía."),
  rate_id: z.coerce
    .number()
    .int()
    .positive()
    .describe("Identificador del tramo.")
})

export type GuaranteeTypeCreate = z.infer<typeof GuaranteeTypeCreateSchema>
export type GuaranteeTypeUpdate = z.infer<typeof GuaranteeTypeUpdateSchema>
export type RateCreate = z.infer<typeof RateCreateSchema>
export type RateUpdate = z.infer<typeof RateUpdateSchema>
