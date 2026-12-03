import { z } from "zod"
import { document_extension_values } from "~/database/enums"

const profile_base = z.object({
  ci: z.string().min(4).max(20).describe("Carnet sin extensión."),
  ci_ext: z
    .enum(document_extension_values)
    .describe("Departamento emisor del carnet."),
  first_name: z.string().min(1).max(80).describe("Nombres."),
  last_name: z.string().min(1).max(80).describe("Apellidos."),
  phone: z.string().min(7).max(20).describe("Teléfono de contacto."),
  email: z.email().optional().describe("Correo de contacto."),
  address: z.string().max(200).optional().describe("Domicilio.")
})

export const CustomerListQuerySchema = z.object({
  q: z.string().trim().max(120).optional().describe("Búsqueda libre."),
  rating: z
    .enum(["no_history", "on_time", "with_delay", "delinquent"])
    .optional()
    .describe("Filtro por calificación."),
  active: z.enum(["true", "false"]).optional().describe("Filtro por estado."),
  page: z.coerce.number().int().min(1).default(1).describe("Página."),
  limit: z.coerce.number().int().min(1).max(50).default(20).describe("Tamaño.")
})

export const CustomerCreateSchema = profile_base.extend({
  notes: z.string().max(2000).optional().describe("Notas del cliente.")
})

export const CustomerUpdateSchema = profile_base.partial().extend({
  notes: z.string().max(2000).optional().describe("Notas del cliente.")
})

export const CustomerIdSchema = z.object({
  id: z.coerce.number().int().positive().describe("Identificador del cliente.")
})

export const ReferenceCreateSchema = z
  .object({
    profile_id: z.coerce
      .number()
      .int()
      .positive()
      .optional()
      .describe("Persona existente que será referencia."),
    ci: z.string().min(4).max(20).optional().describe("Carnet de la referencia."),
    ci_ext: z
      .enum(document_extension_values)
      .optional()
      .describe("Extensión del carnet."),
    first_name: z.string().min(1).max(80).optional().describe("Nombres."),
    last_name: z.string().min(1).max(80).optional().describe("Apellidos."),
    phone: z.string().min(7).max(20).optional().describe("Teléfono."),
    email: z.email().optional().describe("Correo."),
    address: z.string().max(200).optional().describe("Domicilio."),
    relationship: z
      .string()
      .max(60)
      .optional()
      .describe("Vínculo con el cliente."),
    notes: z.string().max(2000).optional().describe("Observaciones.")
  })
  .refine(
    (data) =>
      data.profile_id !== undefined ||
      (data.ci !== undefined &&
        data.first_name !== undefined &&
        data.last_name !== undefined &&
        data.phone !== undefined),
    {
      message: "Indica una persona existente o sus datos completos.",
      path: ["profile_id"]
    }
  )

export const ReferenceUpdateSchema = z.object({
  relationship: z.string().max(60).optional().describe("Vínculo."),
  notes: z.string().max(2000).optional().describe("Observaciones."),
  active: z.boolean().optional().describe("Referencia vigente.")
})

export const ReferenceParamsSchema = z.object({
  id: z.coerce.number().int().positive().describe("Cliente."),
  ref_id: z.coerce.number().int().positive().describe("Referencia.")
})

export type CustomerListQuery = z.infer<typeof CustomerListQuerySchema>
export type CustomerCreate = z.infer<typeof CustomerCreateSchema>
export type CustomerUpdate = z.infer<typeof CustomerUpdateSchema>
export type ReferenceCreate = z.infer<typeof ReferenceCreateSchema>
export type ReferenceUpdate = z.infer<typeof ReferenceUpdateSchema>
