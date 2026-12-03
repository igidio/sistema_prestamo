import { z } from "zod"
import { user_roles } from "~/auth/permissions"

export const UserListQuerySchema = z.object({
  q: z.string().trim().max(120).optional().describe("Búsqueda libre."),
  role: z.enum(user_roles).optional().describe("Filtro por rol."),
  active: z.enum(["true", "false"]).optional().describe("Filtro por estado."),
  page: z.coerce.number().int().min(1).default(1).describe("Página."),
  limit: z.coerce.number().int().min(1).max(50).default(20).describe("Tamaño.")
})

export const UserIdSchema = z.object({
  id: z.coerce.number().int().positive().describe("Identificador del usuario.")
})

export const UserUpdateSchema = z.object({
  first_name: z.string().min(1).max(80).optional().describe("Nombres."),
  last_name: z.string().min(1).max(80).optional().describe("Apellidos."),
  phone: z.string().min(7).max(20).optional().describe("Teléfono."),
  username: z.string().min(3).max(60).optional().describe("Nombre de usuario."),
  email: z.email().optional().describe("Correo de acceso y contacto."),
  address: z.string().max(200).optional().describe("Domicilio."),
  role: z.enum(user_roles).optional().describe("Rol del usuario.")
})

export const AccountProfileSchema = z.object({
  first_name: z.string().min(1).max(80).describe("Nombres."),
  last_name: z.string().min(1).max(80).describe("Apellidos."),
  phone: z.string().min(7).max(20).describe("Teléfono."),
  email: z.email().describe("Correo de contacto."),
  address: z.string().max(200).optional().describe("Domicilio.")
})

export const AccountPasswordSchema = z.object({
  current_password: z.string().min(1).describe("Contraseña actual."),
  new_password: z.string().min(8).max(200).describe("Contraseña nueva.")
})

export type UserListQuery = z.infer<typeof UserListQuerySchema>
export type UserUpdate = z.infer<typeof UserUpdateSchema>
export type AccountProfile = z.infer<typeof AccountProfileSchema>
export type AccountPassword = z.infer<typeof AccountPasswordSchema>
