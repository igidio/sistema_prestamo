import { z } from "zod"

export const LoginSchema = z.object({
  email: z.email().describe("Correo del usuario."),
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

export type LoginDto = z.infer<typeof LoginSchema>
export type RefreshDto = z.infer<typeof RefreshSchema>
export type LogoutDto = z.infer<typeof LogoutSchema>
export type ForgotDto = z.infer<typeof ForgotSchema>
export type ResetDto = z.infer<typeof ResetSchema>
