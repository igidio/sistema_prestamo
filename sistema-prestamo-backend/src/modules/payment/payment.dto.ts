import { z } from "zod";

const date_string = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Usa el formato aaaa-mm-dd.");

export const PaymentCreateSchema = z.object({
  loan_id: z.coerce.number().int().positive().describe("Préstamo."),
  amount: z.coerce.number().positive().describe("Monto cobrado."),
  method: z.enum(["cash", "qr", "transfer"]).describe("Medio de pago."),
  kind: z
    .enum(["payment", "full_settlement"])
    .describe("Cobro normal o cancelación total."),
  paid_at: z.coerce.date().optional().describe("Fecha real del cobro."),
  notes: z.string().optional().describe("Observaciones."),
});

export const PaymentWaiverSchema = z.object({
  loan_id: z.coerce.number().int().positive().describe("Préstamo."),
  amount: z.coerce.number().positive().describe("Mora a condonar."),
  notes: z.string().min(1).max(2000).describe("Motivo de la condonación."),
});

export const PaymentIdSchema = z.object({
  id: z.coerce.number().int().positive().describe("Identificador del cobro."),
});

export const PaymentReasonSchema = z.object({
  reason: z.string().min(1).max(200).describe("Motivo de anulación."),
});

export const PaymentListQuerySchema = z.object({
  q: z.string().trim().max(120).optional().describe("Búsqueda por cliente."),
  method: z.enum(["cash", "qr", "transfer"]).optional().describe("Método."),
  kind: z
    .enum(["payment", "renewal", "full_settlement", "waiver"])
    .optional()
    .describe("Tipo de movimiento."),
  loan_id: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .describe("Filtro por préstamo."),
  from: date_string.optional().describe("Desde la fecha de cobro."),
  to: date_string.optional().describe("Hasta la fecha de cobro."),
  page: z.coerce.number().int().min(1).default(1).describe("Página."),
  limit: z.coerce.number().int().min(1).max(50).default(20).describe("Tamaño."),
});

export type PaymentCreate = z.infer<typeof PaymentCreateSchema>;
export type PaymentWaiver = z.infer<typeof PaymentWaiverSchema>;
export type PaymentListQuery = z.infer<typeof PaymentListQuerySchema>;
