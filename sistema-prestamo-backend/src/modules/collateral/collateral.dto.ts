import { z } from "zod";

const date_string = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Usa el formato aaaa-mm-dd.");

const serial_body = z.object({
  kind: z
    .enum(["vehicle", "mobile", "laptop", "other"])
    .describe("Tipo de serie."),
  value: z.string().trim().min(1).max(60).describe("Número de serie."),
  detail: z.string().trim().max(200).optional().describe("Detalle."),
});

const photo_body = z.object({
  path: z.string().trim().min(1).max(255).describe("Ruta de la foto."),
  caption: z.string().trim().max(120).optional().describe("Descripción."),
});

export const CollateralListQuerySchema = z.object({
  q: z.string().trim().max(120).optional().describe("Búsqueda libre."),
  custody_status: z
    .enum(["in_custody", "returned", "in_auction", "auctioned"])
    .optional()
    .describe("Estado de custodia."),
  guarantee_type_id: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .describe("Tipo de garantía."),
  loan_id: z.coerce.number().int().positive().optional().describe("Préstamo."),
  page: z.coerce.number().int().min(1).default(1).describe("Página."),
  limit: z.coerce.number().int().min(1).max(50).default(20).describe("Tamaño."),
});

export const CollateralIdSchema = z.object({
  id: z.coerce
    .number()
    .int()
    .positive()
    .describe("Identificador de la garantía."),
});

export const CollateralPhotoParamsSchema = z.object({
  id: z.coerce
    .number()
    .int()
    .positive()
    .describe("Identificador de la garantía."),
  photo_id: z.coerce
    .number()
    .int()
    .positive()
    .describe("Identificador de la foto."),
});

export const CollateralCreateSchema = z.object({
  loan_id: z.coerce.number().int().positive().describe("Préstamo."),
  guarantee_type_id: z.coerce
    .number()
    .int()
    .positive()
    .describe("Tipo de la garantía."),
  description: z.string().trim().min(1).max(200).describe("Descripción."),
  brand: z.string().trim().max(80).optional().describe("Marca."),
  model: z.string().trim().max(80).optional().describe("Modelo."),
  appraised_value: z.coerce.number().positive().describe("Avalúo en Bs."),
  location: z.string().trim().min(1).max(120).describe("Ubicación."),
  received_at: date_string.describe("Fecha de recepción."),
  condition_notes: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .describe("Estado al recibir."),
  serial: serial_body.optional().describe("Serie del bien."),
  photos: z
    .array(photo_body)
    .min(1, "Registra al menos una foto.")
    .describe("Fotos del bien."),
});

export const CollateralUpdateSchema = z
  .object({
    description: z.string().trim().min(1).max(200).optional(),
    brand: z.string().trim().max(80).optional(),
    model: z.string().trim().max(80).optional(),
    appraised_value: z.coerce.number().positive().optional(),
    location: z.string().trim().min(1).max(120).optional(),
    condition_notes: z.string().trim().max(2000).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "Envía al menos un cambio.",
  });

export const CollateralAuctionSchema = z.object({
  action: z
    .enum(["start", "auctioned"])
    .describe("Pasar a remate o marcar como rematada."),
});

export type CollateralListQuery = z.infer<typeof CollateralListQuerySchema>;
export type CollateralCreate = z.infer<typeof CollateralCreateSchema>;
export type CollateralUpdate = z.infer<typeof CollateralUpdateSchema>;
export type CollateralAuction = z.infer<typeof CollateralAuctionSchema>;
