import { z } from "zod"
import { user_roles } from "~/auth/permissions"
import { document_extension_values } from "~/database/enums"

export const LoginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .describe("Nombre de usuario o correo del usuario."),
  password: z.string().min(1).max(200).describe("Contraseña del usuario.")
})

export const RefreshSchema = z.object({
  refresh_token: z.string().min(1).describe("Token de refresco vigente.")
})

export const LogoutSchema = z.object({
  refresh_token: z.string().min(1).optional().describe("Token de refresco a revocar.")
})

export const ForgotSchema = z.object({
  email: z.email().describe("Correo de la cuenta.")
})

export const ResetSchema = z.object({
  token: z.string().min(1).describe("Token de recuperación."),
  password: z.string().min(8).max(200).describe("Nueva contraseña.")
})

export const InvitationSchema = z.object({
  email: z.email().describe("Correo de la persona invitada."),
  role: z.enum(user_roles).describe("Rol que tendrá la cuenta.")
})

export const InvitationIdSchema = z.object({
  id: z.coerce.number().int().positive().describe("Identificador de la invitación.")
})

export const InvitationTokenSchema = z.object({
  token: z.string().min(1).describe("Token de la invitación.")
})

export const SignupSchema = z.object({
  token: z.string().min(1).describe("Token de la invitación."),
  first_name: z.string().min(1).max(80).describe("Nombres."),
  last_name: z.string().min(1).max(80).describe("Apellidos."),
  ci: z.string().min(4).max(20).describe("Carnet de identidad sin extensión."),
  ci_ext: z
    .enum(document_extension_values)
    .default("LP")
    .describe("Departamento emisor del carnet."),
  phone: z.string().min(7).max(20).describe("Teléfono de contacto."),
  address: z.string().max(200).optional().describe("Domicilio."),
  password: z.string().min(8).max(200).describe("Contraseña de la cuenta.")
})

export type LoginDto = z.infer<typeof LoginSchema>
export type RefreshDto = z.infer<typeof RefreshSchema>
export type LogoutDto = z.infer<typeof LogoutSchema>
export type ForgotDto = z.infer<typeof ForgotSchema>
export type ResetDto = z.infer<typeof ResetSchema>
export type InvitationDto = z.infer<typeof InvitationSchema>
export type SignupDto = z.infer<typeof SignupSchema>
