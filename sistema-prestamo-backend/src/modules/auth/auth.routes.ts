import { Elysia, status } from "elysia"
import { plugin_auth } from "~/plugins/auth"
import {
  ForgotSchema,
  LoginSchema,
  LogoutSchema,
  RefreshSchema,
  ResetSchema
} from "./auth.dto"
import { auth_service } from "./auth.service"

export const auth_routes = new Elysia({ prefix: "/api/auth" })
  .use(plugin_auth)
  .post("/login", async ({ body }) => await auth_service.login(body), {
    auth: false,
    body: LoginSchema
  })
  .post("/refresh", async ({ body }) => await auth_service.refresh(body), {
    auth: false,
    body: RefreshSchema
  })
  .post(
    "/forgot",
    async ({ body }) => status(202, await auth_service.forgot(body)),
    {
      auth: false,
      body: ForgotSchema
    }
  )
  .post("/reset", async ({ body }) => await auth_service.reset(body), {
    auth: false,
    body: ResetSchema
  })
  .post(
    "/logout",
    async ({ body, user }) => await auth_service.logout(user, body),
    {
      auth: true,
      body: LogoutSchema
    }
  )
  .get("/me", async ({ user }) => await auth_service.me(user.id), {
    auth: true
  })
