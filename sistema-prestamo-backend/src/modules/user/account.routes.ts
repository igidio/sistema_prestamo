import { Elysia } from "elysia"
import { plugin_auth } from "~/plugins/auth"
import { auth_service } from "../auth/auth.service"
import { AccountPasswordSchema, AccountProfileSchema } from "./user.dto"
import { user_service } from "./user.service"

export const account_routes = new Elysia({ prefix: "/api/account" })
  .use(plugin_auth)
  .get("/", async ({ user }) => await auth_service.me(user.id), {
    auth: true
  })
  .patch(
    "/profile",
    async ({ body, user }) => {
      await user_service.update_profile(user.id, body)

      return await auth_service.me(user.id)
    },
    {
      auth: true,
      body: AccountProfileSchema
    }
  )
  .patch(
    "/password",
    async ({ body, user }) => await user_service.change_password(user.id, body),
    {
      auth: true,
      body: AccountPasswordSchema
    }
  )
