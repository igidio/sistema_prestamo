import { z } from "zod";

const date_string = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Usa el formato aaaa-mm-dd.");

export const NotificationEventSchema = z.enum([
  "loan_granted",
  "payment_registered",
  "due_reminder",
  "overdue_notice",
]);

export const NotificationStatusSchema = z.enum([
  "pending",
  "sent",
  "failed",
  "cancelled",
]);

export const NotificationListQuerySchema = z.object({
  q: z.string().trim().max(120).optional().describe("Búsqueda por cliente."),
  event: NotificationEventSchema.optional().describe("Evento."),
  status: NotificationStatusSchema.optional().describe("Estado."),
  from: date_string.optional().describe("Desde la fecha de creación."),
  to: date_string.optional().describe("Hasta la fecha de creación."),
  page: z.coerce.number().int().min(1).default(1).describe("Página."),
  limit: z.coerce.number().int().min(1).max(50).default(20).describe("Tamaño."),
});

export const NotificationIdSchema = z.object({
  id: z.coerce
    .number()
    .int()
    .positive()
    .describe("Identificador de la notificación."),
});

export const NotificationCreateSchema = z.object({
  event: NotificationEventSchema.describe("Evento permitido."),
  loan_id: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .describe("Préstamo de la notificación."),
  payment_id: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .describe("Pago de la notificación."),
});

export type NotificationListQuery = z.infer<typeof NotificationListQuerySchema>;
export type NotificationCreate = z.infer<typeof NotificationCreateSchema>;
