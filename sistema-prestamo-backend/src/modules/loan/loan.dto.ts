import { z } from "zod";

const date_string = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Usa el formato aaaa-mm-dd.");

const serial_schema = z.object({
  kind: z
    .enum(["vehicle", "mobile", "laptop", "other"])
    .describe("Tipo de identificación."),
  value: z.string().min(1).max(60).describe("Número de serie o placa."),
  detail: z.string().max(200).optional().describe("Detalle adicional."),
});

const photo_schema = z.object({
  path: z.string().min(1).max(255).describe("Ruta o URL de la foto."),
  caption: z.string().max(120).optional().describe("Descripción de la foto."),
});

const collateral_schema = z.object({
  guarantee_type_id: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .describe("Tipo del bien; por defecto el del préstamo."),
  description: z.string().min(1).max(200).describe("Descripción del bien."),
  brand: z.string().max(80).optional().describe("Marca."),
  model: z.string().max(80).optional().describe("Modelo."),
  appraised_value: z.coerce.number().positive().describe("Avalúo en Bs."),
  location: z.string().min(1).max(120).describe("Ubicación en bóveda."),
  received_at: date_string.describe("Fecha de recepción."),
  condition_notes: z.string().optional().describe("Estado al recibir."),
  serial: serial_schema.optional(),
  photos: z.array(photo_schema).optional(),
});

export const LoanListQuerySchema = z.object({
  q: z.string().trim().max(120).optional().describe("Búsqueda por cliente."),
  status: z
    .enum(["active", "paid", "guarantee_executed", "overdue"])
    .optional()
    .describe("Filtro por estado."),
  customer_id: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .describe("Filtro por cliente."),
  from: date_string.optional().describe("Desde la fecha de inicio."),
  to: date_string.optional().describe("Hasta la fecha de inicio."),
  page: z.coerce.number().int().min(1).default(1).describe("Página."),
  limit: z.coerce.number().int().min(1).max(50).default(20).describe("Tamaño."),
});

export const LoanIdSchema = z.object({
  id: z.coerce
    .number()
    .int()
    .positive()
    .describe("Identificador del préstamo."),
});

export const LoanCreateSchema = z.object({
  customer_id: z.coerce.number().int().positive().describe("Cliente."),
  guarantee_type_id: z.coerce
    .number()
    .int()
    .positive()
    .describe("Tipo de garantía principal."),
  amount: z.coerce.number().positive().describe("Capital en Bs."),
  term_months: z.coerce
    .number()
    .int()
    .min(1)
    .max(60)
    .describe("Plazo en meses."),
  payment_modality: z
    .enum(["installments", "single_payment"])
    .describe("Modalidad de pago."),
  start_date: date_string.describe("Fecha de entrega."),
  notes: z.string().optional().describe("Observaciones."),
  collaterals: z
    .array(collateral_schema)
    .min(1)
    .describe("Bienes dejados en garantía."),
});

export const LoanUpdateSchema = z.object({
  notes: z.string().optional().describe("Observaciones."),
  due_date: date_string.optional().describe("Nueva fecha límite."),
});

export const LoanRenewSchema = z.object({
  guarantee_type_id: z.coerce
    .number()
    .int()
    .positive()
    .describe("Tipo de garantía del nuevo préstamo."),
  amount: z.coerce.number().positive().describe("Nuevo capital."),
  term_months: z.coerce.number().int().min(1).max(60).describe("Nuevo plazo."),
  payment_modality: z
    .enum(["installments", "single_payment"])
    .describe("Nueva modalidad."),
  start_date: date_string.describe("Fecha de entrega del nuevo préstamo."),
  notes: z.string().optional().describe("Observaciones."),
});

export const LoanReasonSchema = z.object({
  reason: z.string().min(1).max(200).describe("Motivo."),
});

export type LoanListQuery = z.infer<typeof LoanListQuerySchema>;
export type LoanCreate = z.infer<typeof LoanCreateSchema>;
export type LoanUpdate = z.infer<typeof LoanUpdateSchema>;
export type LoanRenew = z.infer<typeof LoanRenewSchema>;
